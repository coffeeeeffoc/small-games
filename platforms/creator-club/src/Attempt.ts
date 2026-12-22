import type { Online } from './Online';

// The client never submits a total. Turns and 60 Hz street orders are replayed
// against the server's own level catalogue before a record or credit exists.
export class Attempt {
  private started: Promise<any>;
  private net: Online;
  private query = '';
  private owner: string;
  readonly frames: any[] = [];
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
      if (!this.frames.length) return false;
      const url = '/runs/' + started.id;
      await this.net.call(url + '/actions', {
        seq: 1,
        frames: this.frames.map((input) => ({ ticks: 0, input })),
      });
      const result = await this.net.call(url + '/finish', { seq: 1 });
      if (result?.accepted !== true) return false;
    }
    return true;
  }
}
