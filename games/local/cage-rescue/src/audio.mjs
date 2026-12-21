// The soundtrack is streamed. Cache short effects after a user gesture.
export function browserAudio() {
  let audio,
    unlocked = false,
    wanted = false,
    closed = false;
  const theme = new Audio();
  theme.preload = 'none';
  theme.loop = true;
  theme.src = './sounds/flight.mp3';
  const cache = new Map();
  const play = (id, chime = false) => {
    if (!audio || closed) return;
    if (chime && (id.startsWith('rescue') || id === 'center')) play('chime');
    if (!cache.has(id)) {
      const url = './sounds/' + id + '.mp3';
      cache.set(
        id,
        fetch(url)
          .then((r) => r.arrayBuffer())
          .then((b) => audio.decodeAudioData(b))
          .catch(() => null),
      );
    }
    void cache.get(id).then((buffer) => {
      if (!buffer || closed || audio.state !== 'running') return;
      const source = audio.createBufferSource(),
        gain = audio.createGain();
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(audio.destination);
      gain.gain.value = id === 'wall' ? 0.36 : id === 'tap' ? 0.57 : 0.78;
      source.start();
    });
  };
  function sync() {
    if (unlocked && wanted && !closed) {
      if (theme.paused) void theme.play().catch(() => {});
    } else theme.pause();
  }
  return {
    unlock() {
      if (closed) return;
      if (!unlocked) {
        unlocked = true;
        try {
          audio = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        } catch {}
      }
      if (audio?.state === 'suspended') void audio.resume().catch(() => {});
      sync();
    },
    music(on, playing) {
      wanted = on;
      theme.volume = playing ? 0.32 : 0.24;
      sync();
    },
    play,
    dispose() {
      closed = true;
      theme.pause();
      theme.removeAttribute('src');
      void audio?.close().catch(() => {});
      cache.clear();
    },
  };
}
export function nativeAudio(wx, base) {
  let music,
    wanted = false,
    active = false,
    next = 0;
  const voices = [];
  function voice() {
    const source = wx.createInnerAudioContext?.();
    if (source) source.obeyMuteSwitch = true;
    return source;
  }
  function sync() {
    if (wanted && active) music?.play();
    else music?.pause();
  }
  function play(id, chime = false) {
    if (!active) return;
    if (chime && (id.startsWith('rescue') || id === 'center')) play('chime');
    const slot = next++ % 6;
    const sound = (voices[slot] ??= voice());
    if (!sound) return;
    sound.stop();
    sound.src = base + id + '.mp3';
    sound.volume = id === 'wall' ? 0.36 : 0.78;
    sound.play();
  }
  return {
    unlock() {
      if (active) return;
      active = true;
      sync();
    },
    music(on, playing) {
      wanted = on;
      if (!music && on) {
        music = voice();
        if (music) {
          music.src = base + 'flight.mp3';
          music.loop = true;
        }
      }
      if (music) music.volume = playing ? 0.32 : 0.24;
      sync();
    },
    play,
    dispose() {
      active = false;
      for (const voice of [music, ...voices]) voice?.destroy();
    },
  };
}
