import { recording } from './audio.js';

// A listening queue never advances a lesson or changes the learner's recall score.
export class Radio {
  constructor(a) {
    this.a = a;
    this.generation = 0;
  }
  open() {
    this.pause();
    const { p, deck, host } = this.a;
    this.all = deck.filter(recording);
    this.gap = [2, 4, 6].includes(p.radioGap) ? p.radioGap : 4;
    this.repeat = ['none', 'one', 'all'].includes(p.radioRepeat) ? p.radioRepeat : 'none';
    this.slow = !!p.radioSlow;
    this.mask = !!p.radioMask;
    this.local = false;
    this.cached = this.all.filter((e) => recording(e).local);
    this.select(false);
    this.a.go('radio');
    const page = this.a.revision;
    Promise.resolve()
      .then(() => host.voiceKeys?.())
      .catch(() => null)
      .then((keys) => {
        if (!this.a.live || this.a.revision !== page) return;
        if (keys)
          this.cached = this.all.filter((e) => {
            const r = recording(e);
            return r.local || keys.has(r.key);
          });
        if (host.offline) this.select(true);
        else this.a.paint();
      });
  }
  get entry() {
    return this.queue?.[this.index];
  }
  select(local) {
    this.pause();
    this.local = local;
    this.queue = local ? this.cached : this.all;
    this.index = Math.max(
      0,
      this.queue.findIndex((e) => e.word === this.a.p.radioWord),
    );
    this.finished = false;
    this.reveal = false;
    this.error = false;
    if (this.a.page === 'radio') this.a.paint();
  }
  setting(key, value) {
    this[key] = value;
    this.a.change('radio' + key[0].toUpperCase() + key.slice(1), value);
  }
  pause() {
    this.generation++;
    this.playing = false;
    this.rest = false;
    clearTimeout(this.timer);
    if (this.a.page === 'radio') this.a.host.sound.stop();
  }
  skip(delta, play = this.playing) {
    this.pause();
    if (!this.queue.length) return;
    this.index = (this.index + delta + this.queue.length) % this.queue.length;
    this.finished = false;
    this.reveal = false;
    this.error = false;
    if (play) this.start();
    else this.a.paint();
  }
  async start() {
    this.pause();
    const a = this.a;
    if (a.page !== 'radio' || !a.live || a.hidden || !this.entry) return;
    if (this.finished) this.index = 0;
    this.finished = this.error = this.reveal = false;
    this.playing = true;
    const token = this.generation;
    const current = () => token === this.generation && a.page === 'radio' && a.live && !a.hidden;
    const failed = () => {
      if (!current()) return;
      this.pause();
      this.error = true;
      a.paint();
    };
    const ended = () => {
      if (!current() || this.rest) return;
      clearTimeout(this.timer);
      this.rest = true;
      a.paint();
      this.timer = setTimeout(() => {
        if (!current()) return;
        if (this.repeat === 'none' && this.index === this.queue.length - 1) {
          this.pause();
          this.finished = true;
          a.change('radioWord', '');
        } else this.skip(this.repeat === 'one' ? 0 : 1, true);
      }, this.gap * 1000);
    };
    this.timer = setTimeout(failed, 24000);
    a.paint();
    try {
      await a.host.sound.speak(recording(this.entry), this.slow, ended, failed);
      if (current() && a.p.radioWord !== this.entry.word) a.change('radioWord', this.entry.word);
    } catch {
      failed();
    }
  }
}
