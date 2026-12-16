import { orchestra } from '../src/audio.mjs';

export function music(sdk, prefs) {
  if (!sdk.createInnerAudioContext) return orchestra(prefs, () => sdk.createWebAudioContext());
  const voices = new Map();
  let playing = false;
  function voice(id) {
    if (!voices.has(id)) {
      const v = sdk.createInnerAudioContext();
      v.src = 'music/' + id + '.wav';
      v.loop = id === 'theme';
      v.volume = v.loop ? 0.66 : 0.75;
      voices.set(id, v);
    }
    return voices.get(id);
  }
  function sample(id) {
    if (!prefs.sound) return;
    try {
      const v = voice(id);
      v.stop();
      v.play();
    } catch {}
  }
  function update() {
    try {
      if (playing && prefs.music) voice('theme').play();
      else voices.get('theme')?.pause();
    } catch {}
  }
  function pause() {
    playing = false;
    for (const v of voices.values())
      try {
        v.pause();
      } catch {}
  }
  return {
    tap: () => sample('tap'),
    sample,
    update,
    start() {
      playing = true;
      update();
    },
    step(r) {
      for (const e of r.events) {
        if (e.type === 'count') sample(e.value ? 'tap' : 'ring');
        if (e.type === 'star') sample(r.style?.音效 ? 'chime' : 'star');
        if (['hit', 'jump', 'lift', 'tired', 'ring', 'complete', 'fail', 'cross'].includes(e.type))
          sample(e.type);
        if (['rush', 'skill', 'revive'].includes(e.type)) sample('ring');
      }
    },
    finish() {
      playing = false;
      update();
    },
    pause,
    dispose() {
      pause();
      for (const v of voices.values()) v.destroy?.();
      voices.clear();
    },
  };
}
