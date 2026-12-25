import type { Online } from './Online';

// The client never submits a total. Turns and 60 Hz street orders are replayed
// against the server's own level catalogue before a record or credit exists.
export class Attempt {
  private started: Promise<any>;
  private net: Online;
  private query = '';
  private owner: string;
  private turns: unknown[] = [];
  private accepted = 0;
  private checkpoint = Promise.resolve();
  // All three puzzle clients append a turn through this interface. Sequential
  // writes keep a lost reply retryable without adding idle heartbeats.
  readonly frames = {
    push: (input: unknown) => {
      if (!this.eligible || this.finished || this.query) return;
      this.turns.push(input);
      this.checkpoint = this.checkpoint.then(() => this.flush()).catch(() => {});
    },
  };
  eligible = true;
  finished = false;
  constructor(net: Online, mode: string, level: number, street?: any) {
    this.net = net;
    this.owner = net.owner;
    if (street) {
      const fields = { version: 'street-solo-v2', level, mode, ...street };
      this.query =
        '?' +
        Object.entries(fields)
          .map(([key, val]) => key + '=' + encodeURIComponent(String(val)))
          .join('&');
      this.started = net
        .api('/runs/cops-robbers-realtime/start' + this.query, {})
        .catch(() => null);
    } else {
      const version =
        net.c.g.puzzleVersion ??
        (net.id === 'xiangqi-five' ? 'five-puzzles-v1' : 'patrol-puzzles-v1');
      this.started = net
        .call('/runs', { board: mode, levelId: String(level), version })
        .catch(() => null);
    }
  }
  private async flush() {
    const run = await this.started;
    if (!run) return;
    while (this.accepted < this.turns.length) {
      if (!this.eligible || this.owner !== this.net.owner) return;
      const seq = this.accepted + 1;
      await this.net.call('/runs/' + run.id + '/actions', {
        seq,
        frames: [{ ticks: 0, input: this.turns[this.accepted] }],
      });
      this.accepted = seq;
    }
  }
  async submit(street?: any) {
    if (this.finished || !this.eligible) return false;
    this.finished = true;
    const started = await this.started;
    if (!started || !this.eligible || (this.owner && this.owner !== this.net.owner)) return false;
    if (this.query) {
      const result = await this.net.api(
        '/runs/cops-robbers-realtime' + this.query + '&admissionId=' + started.admissionId,
        street,
      );
      if (result?.accepted !== true) return false;
    } else {
      if (!this.turns.length) return false;
      await this.checkpoint;
      await this.flush();
      if (!this.eligible || this.owner !== this.net.owner || this.accepted !== this.turns.length)
        return false;
      const result = await this.net.call('/runs/' + started.id + '/finish', { seq: this.accepted });
      if (result?.accepted !== true) return false;
    }
    return true;
  }
}
