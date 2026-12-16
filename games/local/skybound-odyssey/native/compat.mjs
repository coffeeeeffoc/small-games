// Three constructs a default loading manager at import time, even though all
// art is loaded by the platform SDK. Mini games need not provide Fetch APIs.
if (typeof globalThis.AbortController !== 'function') {
  class Signal {
    constructor() {
      this.aborted = false;
      this.listeners = new Set();
    }
    addEventListener(name, cb) {
      if (name === 'abort') this.listeners.add(cb);
    }
    removeEventListener(name, cb) {
      if (name === 'abort') this.listeners.delete(cb);
    }
    abort(reason) {
      if (this.aborted) return;
      this.aborted = true;
      this.reason = reason;
      const event = { type: 'abort', target: this };
      this.onabort?.(event);
      for (const listener of this.listeners) listener.call(this, event);
      this.listeners.clear();
    }
  }
  globalThis.AbortSignal ??= Signal;
  globalThis.AbortController = class {
    constructor() {
      this.signal = new Signal();
    }
    abort(reason) {
      this.signal.abort(reason);
    }
  };
}
