import { clamp, randomFor, JOURNEY } from './content.mjs';

const hz = (note) => 440 * Math.pow(2, (note - 69) / 12);
const roots = [50, 45, 47, 43, 50, 52, 47, 43, 45, 50];
const steps = [0, 7, 9, 12, 14, 19, 21, 24, 26, 28];
const chords = [
  [0, 7, 16, 21],
  [0, 7, 14, 19],
  [0, 7, 15, 22],
  [0, 7, 16, 21],
];

// Shared orchestration for the live Web Audio mix and lossless video export.
// All sound is synthesized locally. No network, sample pack, or microphone.
export function scoreGraph(ctx) {
  const gain = (volume, out) => {
    const g = ctx.createGain();
    g.gain.value = volume;
    g.connect(out);
    return g;
  };
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -17;
  master.ratio.value = 4;
  master.connect(ctx.destination);
  const music = gain(0.79, master),
    fx = gain(0.72, master);
  function spread(out, angle) {
    if (!ctx.createStereoPanner) return out;
    const speaker = ctx.createStereoPanner();
    speaker.pan.value = angle;
    speaker.connect(out);
    return speaker;
  }
  const harp = spread(music, -0.28),
    keys = spread(music, 0.31);
  const shimmer = [spread(fx, -0.34), spread(fx, 0.34)];
  const echoes = ctx.createDelay(2);
  echoes.delayTime.value = 0.368;
  const feedback = gain(0.28, echoes);
  echoes.connect(feedback);
  echoes.connect(gain(0.26, music));

  function tone(
    out,
    at,
    note,
    volume,
    length,
    type = 'sine',
    attack = 0.012,
    bend = 0,
    echo = false,
  ) {
    const source = ctx.createOscillator(),
      envelope = gain(0, out);
    source.type = type;
    source.frequency.setValueAtTime(hz(note), at);
    if (bend) source.frequency.exponentialRampToValueAtTime(hz(note + bend), at + length);
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + attack);
    envelope.gain.exponentialRampToValueAtTime(0.00007, at + length);
    source.connect(envelope);
    if (echo) envelope.connect(feedback);
    source.start(at);
    source.stop(at + length + 0.05);
  }
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = noise.getChannelData(0),
    rand = randomFor(7602);
  for (let i = 0; i < data.length; i++) data[i] = rand() * 2 - 1;
  function breeze(out, at, level, frequency) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      volume = gain(level, out);
    src.buffer = noise;
    src.loop = true;
    src.connect(filter);
    filter.connect(volume);
    filter.frequency.value = frequency;
    filter.type = 'lowpass';
    filter.Q.value = 0.45;
    src.start(at);
    return { src, filter, volume };
  }
  const wind = breeze(fx, 0, 0, 300);
  function whoosh(t, volume, duration, freq = 850) {
    const b = breeze(fx, t, 0, freq);
    b.volume.gain.setValueAtTime(0, t);
    b.volume.gain.linearRampToValueAtTime(volume, t + duration * 0.19);
    b.volume.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    b.filter.frequency.setValueAtTime(freq, t);
    b.filter.frequency.exponentialRampToValueAtTime(freq * 0.24, t + duration);
    b.src.stop(t + duration + 0.03);
  }
  function travel(t, speed, wing) {
    wind.volume.gain.setTargetAtTime(
      speed === 0 ? 0 : 0.017 + 0.119 * clamp((speed - 14) / 37, 0, 1),
      t,
      0.111,
    );
    wind.filter.frequency.setTargetAtTime(180 + speed * 15 + wing * 304, t, 0.17);
  }
  function beat(t, tick, index) {
    const bar = Math.floor(tick / 8) % 4,
      step = tick % 8;
    const root = roots[index % 10] + [0, -5, -3, -7][bar];
    const chord = chords[bar];
    if (!step) {
      for (const note of chord) tone(music, t, root + note, 0.048, 3.26, 'sine', 0.43);
      tone(music, t, root - 12, 0.087, 2.34, 'triangle', 0.116);
    }
    // Alternating harp ostinato with a quieter, longer answering phrase.
    if ([0, 3, 5].includes(step)) {
      const tune = [
        [16, 19, 21],
        [19, 16, 14],
        [16, 12, 9],
        [7, 9, 14],
      ];
      const pitch = roots[index % 10] + tune[bar][step === 0 ? 0 : step === 3 ? 1 : 2];
      tone(keys, t, pitch, 0.06, step === 0 ? 1.78 : 1.29, 'triangle', 0.103, 0.06, true);
      tone(keys, t, pitch + 12, 0.014, 0.88, 'sine', 0.19, -0.05);
    }
    const octave = [0, 12, 12, 12, 0, 12, 12, 12][step];
    const pitch = root + chord[[0, 1, 2, 1, 1, 2, 3, 1][step]] + octave;
    const percussive = index === 6 || index === 8;
    if (step !== 7 || index % 2)
      tone(harp, t, pitch, 0.038 + (step % 4 === 0 ? 0.022 : 0), 1.27, 'sine', 0.013, 0, true);
    if ((tick % 16 === 5 || tick % 16 === 10) && index !== 8)
      tone(music, t, pitch + 12, 0.029, 1.72, 'sine', 0.21);
    if (percussive && step % 2 === 0) tone(music, t, 42, 0.092, 0.33, 'sine', 0.011, -20);
  }
  function cue(event, t) {
    switch (event.type) {
      case 'count': {
        const note = [81, 76, 73, 69][event.value] ?? 69;
        tone(fx, t, note, 0.066, 0.49);
        tone(fx, t + 0.033, note + 12, 0.024, 0.32);
        if (!event.value) tone(fx, t + 0.096, 88, 0.04, 0.78);
        break;
      }
      case 'tap':
        tone(fx, t, 78, 0.047, 0.156);
        tone(fx, t + 0.035, 85, 0.039, 0.221);
        break;
      case 'star': {
        const n = (event.chime ? 78 : 66) + steps[(event.value - 1) % steps.length];
        const ear = shimmer[event.x < 0 ? 0 : 1];
        tone(ear, t, n, 0.041, 0.43);
        tone(ear, t, n + 12, 0.011, 0.218);
        break;
      }
      case 'jump':
        whoosh(t, 0.24, 0.59, 1820);
        tone(fx, t, 67, 0.081, 0.41, 'sine', 0.012, 9);
        break;
      case 'cross':
        tone(fx, t, 81, 0.048, 0.65, 'sine', 0.012);
        tone(fx, t + 0.089, 88, 0.027, 0.52);
        break;
      case 'tired':
        tone(fx, t, 62, 0.04, 0.25, 'triangle', 0.017, -5);
        break;
      case 'lift':
        tone(fx, t, 79, 0.08, 0.28);
        tone(fx, t + 0.069, 86, 0.065, 0.32);
        break;
      case 'revive':
      case 'skill':
        [69, 76, 81, 85, 88].forEach((n, i) => tone(fx, t + i * 0.06, n, 0.055, 0.58));
        break;
      case 'fail':
        whoosh(t, 0.4, 0.73, 740);
        [69, 65, 57].forEach((n, i) => tone(fx, t + i * 0.115, n, 0.074, 0.9));
        break;
      case 'land':
        whoosh(t, 0.38, 0.427, 680);
        tone(fx, t, 45, 0.129, 0.226, 'sine', 0.011, -12);
        break;
      case 'hit':
        whoosh(t, 0.47, 0.53, 1150);
        tone(fx, t, 57, 0.103, 0.49, 'triangle', 0.015, -24);
        break;
      case 'skim':
        whoosh(t, 0.29, 0.477, 2450);
        break;
      case 'ring':
      case 'landscape':
      case 'rush':
      case 'complete': {
        const end = event.type === 'complete',
          strong = end || event.type === 'landscape';
        whoosh(t, 0.146, strong ? 1.8 : 0.56, 1460);
        if (event.type === 'landscape') {
          if (event.value === 'rail') {
            for (const n of [68, 73, 77]) {
              tone(shimmer[0], t + 1.12, n, 0.032, 1.68, 'sine', 0.12, -1.3, true);
              tone(shimmer[0], t + 1.79, n, 0.019, 1.21, 'sine', 0.12, -2.2, true);
            }
            whoosh(t + 1.16, 0.17, 2.24, 2290);
          }
          if (['tide', 'falls', 'cloud'].includes(event.value)) {
            whoosh(t + 0.57, 0.29, 3.12, 1827);
            whoosh(t + 4.44, 0.29, 2.86, 1143);
          }
          if (['rift', 'cloud', 'orbit'].includes(event.value))
            tone(fx, t + 0.36, 41, 0.138, 2.24, 'sine', 0.23, -12);
          if (['meadow', 'bough'].includes(event.value)) {
            for (let i = 0; i < 4; i++)
              tone(
                shimmer[i % 2],
                t + 1.22 + i * 0.15,
                91 + (i % 2) * 3,
                0.024,
                0.226,
                'sine',
                0.043,
                6,
              );
          }
        }
        const notes = strong ? [62, 69, 74, 78, 81, 86] : [76, 81, 88];
        notes.forEach((note, i) =>
          tone(
            fx,
            t + i * (strong ? 0.133 : 0.077),
            note,
            strong ? 0.063 : 0.033,
            strong ? 1.68 : 0.76,
          ),
        );
        break;
      }
    }
  }
  return {
    beat,
    travel,
    cue,
    set(p) {
      music.gain.setTargetAtTime(p.music ? 0.79 : 0, ctx.currentTime, 0.022);
      fx.gain.setTargetAtTime(p.sound ? 0.72 : 0, ctx.currentTime, 0.022);
    },
  };
}

export function orchestra(preferences, createAudio = () => new AudioContext()) {
  let ctx,
    graph,
    beat = 0,
    due = 0,
    lastWind = 0;
  function awake() {
    if (!preferences.sound && !preferences.music && !ctx) return;
    try {
      if (!ctx) {
        ctx = createAudio();
        graph = scoreGraph(ctx);
        graph.set(preferences);
      }
      if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    } catch {
      graph = null;
    }
  }
  return {
    awake,
    tap() {
      awake();
      if (graph) graph.cue({ type: 'tap' }, ctx.currentTime);
    },
    start() {
      awake();
      due = ctx?.currentTime ?? 0;
      beat = 0;
      lastWind = -1;
    },
    update() {
      awake();
      graph?.set(preferences);
    },
    sample(type) {
      awake();
      graph?.cue({ type, value: 1, x: 1, chime: true }, ctx.currentTime);
    },
    step(run, wing) {
      if (!graph) return;
      const now = ctx.currentTime;
      if (due < now - 0.1) due = now;
      while (due < now + 0.116) {
        graph.beat(due, beat++, JOURNEY.indexOf(run.key));
        due += 0.298;
      }
      if (lastWind < now - 0.07) {
        graph.travel(now, run.speed, wing);
        lastWind = now;
      }
      for (const e of run.events)
        graph.cue(e.type === 'star' && run.style?.音效 ? { ...e, chime: true } : e, now);
    },
    finish() {
      if (graph) graph.travel(ctx.currentTime, 0, 0);
    },
    pause() {
      if (ctx && ctx.state === 'running') void ctx.suspend().catch(() => {});
    },
    dispose() {
      if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {});
    },
  };
}
