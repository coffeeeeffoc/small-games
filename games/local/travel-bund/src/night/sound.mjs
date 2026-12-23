import { distance, heading, wrap, nodes, ferry, clamp, shore, atZ, zhongshan } from './trail.mjs';

const names =
  'blue tide avenue horn gull bell steps pursuit rewind unlock tap focus miss win sax key0 key1 key2 key3 bloom'.split(
    ' ',
  );
const loops = ['blue', 'tide', 'sax', 'pursuit', 'avenue'];
const protect = (task) => {
  try {
    return task()?.catch?.(() => {});
  } catch {
    /* Sound is optional. */
  }
};

// Keep the spatial mix independent from the renderer and game clock. Web Audio
// starts on a user gesture, native builds use the host's compressed audio player.
export function soundtrack(host, settings) {
  const sounds = new Map();
  const ctx = host.audioContext?.();
  if (ctx)
    for (const id of names)
      protect(async () => {
        const data = await host.audioData(id);
        const buffer = await ctx.decodeAudioData(data);
        if (ctx.state !== 'closed') sounds.set(id, { buffer });
      });
  let awake = false,
    suspended = false;
  const off = (id) =>
    !awake ||
    suspended ||
    !(id === 'blue' || id === 'sax' || id === 'pursuit' ? settings.music : settings.sound);
  function cut(entry) {
    if (!entry?.playing) return;
    if (ctx) {
      entry.player.stop();
      entry.player.disconnect();
      entry.amp.disconnect();
      entry.pan?.disconnect();
    } else entry.player.pause();
    entry.playing = false;
  }
  function play(id, volume = 0.5, pan = 0) {
    protect(() => {
      const loop = loops.includes(id);
      let entry = sounds.get(id);
      const quiet = off(id) || volume < 0.008;
      if (quiet) {
        cut(entry);
        return;
      }
      if (ctx) {
        if (!entry) return;
        if (!loop) cut(entry);
        if (!entry.playing) {
          const source = ctx.createBufferSource(),
            amp = ctx.createGain(),
            stereo = ctx.createStereoPanner?.();
          source.buffer = entry.buffer;
          source.loop = loop;
          source.connect(amp);
          if (stereo) amp.connect(stereo).connect(ctx.destination);
          else amp.connect(ctx.destination);
          amp.gain.value = loop ? 0 : volume;
          Object.assign(entry, { player: source, amp, pan: stereo });
          source.start();
        }
        entry.amp.gain.setTargetAtTime(volume, ctx.currentTime, loop ? 0.22 : 0.012);
        entry.pan?.pan.setTargetAtTime(pan, ctx.currentTime, 0.09);
      } else {
        if (!entry) {
          const player = host.player(id);
          player.loop = loop;
          entry = { player };
          sounds.set(id, entry);
        }
        entry.player.volume = volume;
        if (!loop || !entry.playing) {
          if (!loop && entry.playing) {
            if (entry.player.stop) entry.player.stop();
            else entry.player.currentTime = 0;
          }
          protect(() => entry.player.play());
        }
      }
      entry.playing = true;
    });
  }
  let horn = 8,
    bell = 23,
    gull = 3,
    elapsed = 0,
    foot = 0;
  return {
    play,
    wake() {
      if (!awake || ctx?.state === 'suspended') protect(() => ctx?.resume());
      awake = true;
    },
    pause(hold) {
      suspended = hold;
      if (hold) {
        for (const sound of sounds.values()) protect(() => cut(sound));
        protect(() => ctx?.suspend());
      } else if (awake) protect(() => ctx?.resume());
    },
    step(dt, moving, sprint) {
      if (!moving) {
        foot = 0;
        return;
      }
      foot -= dt;
      if (foot <= 0) {
        play('steps', 0.16 + 0.14 * Math.random());
        foot = sprint ? 0.245 : 0.39;
      }
    },
    mix(cam, t, walking, chasing = false, listening = false) {
      if (!awake || suspended) return;
      for (const [id, sound] of sounds) if (off(id)) protect(() => cut(sound));
      if (listening) {
        for (const id of loops) play(id, id === 'tide' ? 0.087 : 0);
        return;
      }
      const bearing = (p) => ({ d: distance(cam, p), turn: wrap(heading(cam, p) - cam.yaw) });
      const sax = bearing(nodes.chen),
        pan = (b) => Math.sin(b.turn) * 0.87;
      const solo = walking && !chasing ? clamp((43 - sax.d) / 35, 0, 1) : 0;
      play('pursuit', chasing ? 0.26 : 0);
      play('blue', chasing ? 0 : walking ? 0.195 * (1 - solo) : 0.35);
      play('sax', 0.65 * solo, pan(sax));
      play(
        'tide',
        (walking ? 0.33 : 0.12) * clamp(1 - Math.abs(shore(cam.z) - cam.x) * 0.015, 0.32, 1),
        -Math.sin(cam.yaw) * 0.33,
      );
      const road = bearing({ x: atZ(zhongshan, cam.z), z: cam.z });
      const avenue = clamp((84 - road.d) / 64, 0.22, 1);
      play('avenue', (walking ? 0.39 : 0.08) * avenue * (chasing ? 0.67 : 1), pan(road) * 0.74);
      if (!walking) return;
      elapsed += 0.1;
      if (elapsed > horn) {
        const b = bearing({ x: ferry(t)[0], z: ferry(t)[2] });
        play('horn', Math.min(0.28, 84 / b.d), pan(b));
        horn += 29;
      }
      if (elapsed > gull) {
        const b = bearing({ x: shore(cam.z) + 19, z: cam.z - 15 });
        play('gull', Math.min(0.18, 5 / b.d), pan(b));
        gull += 15;
      }
      if (elapsed > bell) {
        const b = bearing({ x: -431, z: 41 });
        play('bell', Math.min(0.39, 39 / b.d), pan(b));
        bell += 60;
      }
    },
    dispose() {
      for (const entry of sounds.values())
        protect(() => {
          cut(entry);
          entry.player?.destroy?.();
        });
      sounds.clear();
      protect(() => ctx?.close());
    },
  };
}
