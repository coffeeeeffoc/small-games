// Local publication capture. A fresh browser context owns all inputs, storage
// and audio. No dev UI or test hook ships in the game or channel artifacts.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

async function fixtures() {
  const { outputFiles } = await build({
    stdin: {
      contents:
        "export * from './Orchard';export {origin,mature,seedling,water,varieties,dayMs} from './Crops'",
      resolveDir: fileURLToPath(new URL('../creator/', import.meta.url)),
    },
    write: false,
    bundle: true,
    format: 'esm',
  });
  return import(
    'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
  );
}

// Duplicate the game's own Web Audio output. Read both canvases before the
// browser discards the WebGL buffer. Nothing is overlaid on the actual game.
function installRecorder() {
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (output, ...rest) {
    if (output === this.context.destination) {
      window.gardenMix ??= this.context.createMediaStreamDestination();
      connect.call(this, window.gardenMix);
    }
    return connect.call(this, output, ...rest);
  };
  const frame = requestAnimationFrame.bind(window),
    gl = WebGLRenderingContext.prototype;
  const draw = gl.drawElements;
  let dirty = false,
    mirror;
  gl.drawElements = function (...args) {
    if (this.canvas.id === 'garden') dirty = true;
    return draw.apply(this, args);
  };
  window.requestAnimationFrame = (callback) =>
    frame((t) => {
      dirty = false;
      callback(t);
      if (dirty && mirror) mirror(t);
    });
  window.startFilm = async (silent = false) => {
    const source = document.getElementById('garden'),
      hud = document.getElementById('hud');
    const canvas = document.createElement('canvas');
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!window.gardenMix) throw Error('Missing game audio');
    const stream = canvas.captureStream(30);
    if (!silent)
      for (const track of window.gardenMix.stream.getAudioTracks()) stream.addTrack(track);
    const recorder = new MediaRecorder(stream, {
      mimeType: silent ? 'video/webm;codecs=vp8' : 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 9000000,
      audioBitsPerSecond: 128000,
    });
    const frames = [];
    recorder.ondataavailable = (e) => frames.push(e.data);
    window.endFilm = () =>
      new Promise((resolve) => {
        mirror = undefined;
        recorder.onstop = () => {
          stream.getVideoTracks().forEach((t) => t.stop());
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(frames));
        };
        recorder.stop();
      });
    await new Promise((resolve) => {
      let last = -Infinity;
      mirror = (t) => {
        if (t - last < 28) return;
        last = t;
        for (const c of [source, hud]) ctx.drawImage(c, 0, 0, canvas.width, canvas.height);
        resolve();
      };
    });
    recorder.start(1000);
  };
}
async function seed(p, save) {
  await p.evaluate(
    (raw) =>
      new Promise((resolve, reject) => {
        const key = 'my-orchard-v1',
          req = indexedDB.open(key, 1);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction('gardens', 'readwrite');
          tx.objectStore('gardens').put(raw, key);
          tx.onabort = () => reject(tx.error);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
    JSON.stringify(save),
  );
  await p.reload();
}

export async function capture({ open, options, shot, tap, wait, state, still, pause, out }) {
  const o = await fixtures(),
    mode = process.env.ORCHARD_FILM || 'all';
  const { origin } = o;
  if (mode === 'yard') {
    // Every coin in this continuous take comes from the first apple tree.
    const p = await open({ ...options, viewport: { width: 720, height: 1280 } });
    await p.addInitScript(installRecorder);
    await p.reload();
    const press = async (id, ms = 670) => {
      await tap(p, id);
      await pause(ms);
    };
    const pick = async (start) => {
      for (let i = start; i < start + 3; i++) {
        await press('seek', 280);
        await still(p);
        await press('pick-' + i, 730);
        await wait(p, 'picked', i + 1);
      }
      await press('back-walk', 750);
      await still(p);
    };
    const cut = async () => {
      const y = 1280 - (130 * 720) / 390;
      await p.mouse.move(146, y);
      await p.mouse.down();
      for (let i = 1; i <= 42; i++) {
        await p.mouse.move(146 + 437 * Math.sin((i / 42) * Math.PI) ** 2, y);
        await pause(25);
        if (i === 22) await shot(p, 'photo-saw');
      }
      await p.mouse.up();
      await pause(730);
    };
    await press('start');
    await press('map', 150);
    await press('plot-53', 140);
    await press('locate', 530);
    await still(p);
    await p.evaluate(() => window.startFilm());
    await pick(0);
    await press('build', 1950);
    await press('try-deck', 1660);
    await press('plan-check', 1660);
    await press('confirm-build', 840);
    await cut();
    await press('fit-0', 1470);
    await press('try-dryer', 1220);
    await press('paint', 940);
    await press('plan-check', 1550);
    await press('earn-build', 1330);
    await press('sell', 1330);
    await press('continue', 1540);
    await shot(p, 'photo-costs');
    await press('confirm-build', 1050);
    await press('work-step', 1490);
    await press('fit-0', 1670);
    await press('walk-to', 2050);
    await press('map', 690);
    await press('plot-53', 590);
    await press('locate', 590);
    await still(p);
    await pick(3);
    await press('build', 1190);
    await press('arrange', 1430);
    await press('walk-piece', 1420);
    await press('use-piece', 1840);
    await press('dry-action', 3180);
    await shot(p, 'photo-drying');
    const bytes = await p.evaluate(() => window.endFilm());
    await writeFile(out + 'yard.webm', Buffer.from(bytes, 'base64'));
    await p.context().close();
    return;
  }
  if (mode === 'yard-shots') {
    // A separate photo save supplies completed inventory and pets. No
    // test-only overlay is used in the gallery or in the recording above.
    const p = await open({ ...options, viewport: { width: 720, height: 1280 } });
    await state(p, 'home');
    const now = await p.evaluate(() => Date.now());
    const save = o.fresh(now);
    save.climate.city = 0;
    save.climate.until = now + 3600000;
    save.pets = 33;
    save.dog = 5;
    save.cat = 0;
    save.coins = 1843;
    save.guided = true;
    for (const [i, id] of [
      [25, 0],
      [26, 1],
      [28, 0],
      [30, 0],
      [38, 2],
      [40, 1],
      [42, 0],
      [49, 4],
      [54, 1],
      [65, 3],
    ])
      save.plots[i] = o.mature(id, now, i);
    if (!o.valid(save)) throw Error('Invalid garden for photography');
    await seed(p, save);
    const press = async (...ids) => {
      for (const id of ids) await tap(p, id);
    };
    const photo = async (name, time = 850) => {
      await pause(time);
      await shot(p, 'photo-' + name);
    };
    await press('start', 'build', 'skip-build', 'plans-4');
    await photo('book');
    await press('plan-31', 'paint');
    await photo('build');
    await press('plan-check', 'method-2', 'confirm-build');
    await photo('roof', 1500);
    await press('walk-to');
    await photo('house', 1960);
    await press('build', 'arrange', 'frame-box');
    await photo('framing');
    await press('save-box', 'store-0', 'sketch-0');
    await photo('sketch');
    await press('close', 'close', 'world');
    await press('city-1', 'choose-city');
    await state(p, 'play');
    await wait(p, 'coins', 188);
    await press('build', 'plans-4', 'plan-28', 'plan-check', 'method-2', 'confirm-build');
    await wait(p, 'coins', 98);
    await photo('shelter', 1570);
    await press('walk-to', 'world');
    await photo('gardens');
    await press('city-0', 'choose-city');
    await state(p, 'play');
    await wait(p, 'coins', 98);
    await press('pets', 'see-1');
    await still(p);
    await press('order-sit', 'zoom-in');
    await photo('dog', 1620);
    await press('zoom-in');
    await photo('dog-near', 670);
    await press('back-walk');
    await still(p);
    await press('pets', 'see-0');
    await still(p);
    await press('order-sit', 'zoom-in');
    await photo('cat', 1620);
    await press('zoom-in');
    await photo('cat-near', 670);
    await press('back-walk');
    await still(p);
    await press('cabin');
    await pause(1150);
    await press('rest');
    await photo('quilt', 3700);
    await p.context().close();
    return;
  }
  const takeShots = mode === 'all' || mode === 'shots';
  const landscape = async (wide, kind = 4, pets = false, orchard = false) => {
    const viewport = wide ? { width: 1280, height: 720 } : { width: 720, height: 1280 };
    const p = await open({ ...options, viewport });
    await state(p, 'home');
    await p.addInitScript(installRecorder);
    const now = await p.evaluate(() => Date.now());
    const garden = o.fresh(now);
    garden.coins = 185;
    garden.guided = true;
    if (['country', 'lake', 'updates', 'orchard-wide', 'yard-tour'].includes(mode)) {
      garden.climate.city = 0;
      garden.collection.owned.push(125);
      garden.collection.layout[18] = 125;
      garden.climate.until = now + 3600000;
      garden.light = 1;
      garden.livestock.fill(0);
    }
    if (orchard) {
      for (const [i, v] of [
        [39, 3],
        [38, 4],
        [40, 1],
        [41, 0],
        [42, 5],
        [43, 0],
        [50, 3],
        [51, 2],
        [52, 4],
        [55, 1],
        [56, 3],
        [57, 4],
        [64, 1],
        [67, 0],
        [68, 1],
        [25, 3],
        [26, 2],
        [27, 4],
        [28, 1],
        [29, 2],
        [30, 0],
        [31, 3],
        [32, 2],
      ]) {
        garden.plots[i] = o.mature(v, now, i);
      }
    }
    garden.plots[origin] = o.mature(kind, now, origin);
    garden.plots[origin + 1] = o.mature(1, now, origin + 1);
    const peach = o.varieties[1];
    const planted =
      now - Math.round((peach.sapling + (peach.bearing - peach.sapling) * 0.7) * o.dayMs);
    const blossom = o.seedling(1, planted, origin + 2);
    o.water(blossom, planted);
    garden.plots[origin + 2] = blossom;
    if (pets) {
      garden.cat = 0;
      garden.dog = pets === 'cat' ? -1 : 5;
      garden.pets = pets === 'cat' ? 1 : 33;
    }
    if (!o.valid(garden)) throw Error('Invalid garden for recording');
    await seed(p, garden);
    const press = async (id, ms = 0) => {
      await tap(p, id);
      if (ms) await pause(ms);
    };
    const turn = async (id) => {
      await press(id);
      await still(p);
    };
    const photo = async (name) => {
      if (takeShots) await shot(p, 'photo-' + name);
    };
    const film = async (name, action) => {
      await p.evaluate((silent) => window.startFilm(silent), name === 'turn-lane');
      await action();
      const bytes = await p.evaluate(() => window.endFilm());
      if (!bytes) throw Error('Empty recording: ' + name);
      await writeFile(out + name + '.webm', Buffer.from(bytes, 'base64'));
      console.log('RECORDED', name);
    };
    const sweep = async (dx, dy, ms = 1000) => {
      const { width: w, height: h } = viewport;
      const x = 0.36 * w,
        y = 0.55 * h;
      await p.mouse.move(x, y);
      await p.mouse.down();
      const count = Math.round(ms / 34),
        start = Date.now();
      for (let i = 1; i <= count; i++) {
        const t = i / count,
          f = (1 - Math.cos(t * Math.PI)) / 2;
        await p.mouse.move(x + dx * f, y + dy * f);
        await pause(Math.max(0, start + ms * t - Date.now()));
      }
      await p.mouse.up();
    };
    await press('start', 350);
    const locate = async () => {
      await press('map');
      await state(p, 'map');
      await turn('locate');
    };
    const quiet = async () => {
      await press('scenery');
      await wait(p, 'scenery', 'true');
      await pause(2090);
    };
    const see = async (i) => {
      await press('pets');
      if (pets === 'cat') await still(p);
      else await turn('see-' + i);
    };
    return {
      p,
      press,
      turn,
      photo,
      film,
      sweep,
      locate,
      quiet,
      see,
      close: () => p.context().close(),
    };
  };
  if (mode === 'yard-tour') {
    const { p, press, film, sweep, quiet, close } = await landscape(true, 0, true, true);
    const stage = (name) =>
      p.locator('#work-step[aria-label*="' + name + '"]').waitFor({ state: 'attached' });
    const pull = async (turns, curve = false) => {
      const ticks = turns * 28;
      await p.mouse.move(493, 297);
      await p.mouse.down();
      for (let i = 1; i <= ticks; i++) {
        const angle = (i / 28) * Math.PI;
        await p.mouse.move(640 - 147 * Math.cos(angle), 297 + (curve ? 51 * Math.sin(angle) : 0));
        await pause(32);
      }
      await p.mouse.up();
    };
    await film('yard-tour', async () => {
      await pause(1360);
      await press('build', 1350);
      await press('skip-build', 590);
      await press('plans-4', 1430);
      await press('plan-29', 1820);
      await press('plan-check', 1890);
      await press('confirm-build', 950);
      await stage('锯木');
      await pull(2);
      await stage('缝制');
      await pause(930);
      await pull(1);
      await stage('砂浆');
      await pause(780);
      await pull(2, true);
      await stage('铺平');
      await pause(1330);
      for (let i = 0; i < 4; i++) await press('work-step', 1390);
      await press('walk-to', 2170);
      await quiet();
      await sweep(78, 11, 2650);
      await pause(1380);
    });
    await close();
    return;
  }
  if (mode === 'turns') {
    const dog = await landscape(true, 0, true);
    await dog.press('go-home');
    await state(dog.p, 'home');
    await dog.film('turn-lane', async () => pause(14400));
    await dog.press('start', 360);
    await dog.see(1);
    await dog.film('turn-fetch', async () => {
      await dog.press('order-fetch');
      await wait(dog.p, 'pet', 'drop');
      await pause(580);
    });
    await dog.close();
    return;
  }
  if (mode === 'updates') {
    const branch = await landscape(false, 29);
    await branch.locate();
    await branch.turn('seek');
    await branch.sweep(-95, 39, 940);
    await shot(branch.p, 'photo-mangosteen');
    await branch.close();
    const garden = await landscape(false, 15, true, true);
    await pause(1800);
    await shot(garden.p, 'photo-sun');
    await garden.press('cabin', 2200);
    await garden.press('rest', 2100);
    await shot(garden.p, 'photo-quilt');
    await garden.press('diary');
    await garden.press('diary-write');
    await garden.p
      .locator('#note-body')
      .fill('今天摘下了第一颗石榴。\n麦穗还在追那只小瓢虫，\n天都快黑了。');
    await shot(garden.p, 'photo-journal');
    await garden.close();
    const sky = await landscape(false, 0, false, true);
    await sky.press('light');
    await sky.sweep(0, 134, 1120);
    await pause(2200);
    await shot(sky.p, 'photo-moon');
    await sky.close();
    return;
  }
  if (mode === 'orchard-wide') {
    const orchard = await landscape(true, 22);
    await orchard.locate();
    await orchard.turn('seek');
    await orchard.film('starfruit', async () => {
      await pause(340);
      await orchard.sweep(-132, 46, 1970);
      await orchard.press('pick-0', 1120);
    });
    await orchard.close();
    const sky = await landscape(true, 4, false, true);
    await sky.press('light');
    await sky.sweep(-63, 66);
    await sky.quiet();
    await sky.film('moon', async () => {
      await sky.sweep(148, 51, 4070);
      await pause(690);
    });
    await sky.close();
    return;
  }
  if (mode === 'lake') {
    const { p, press, film, sweep, close } = await landscape(false, 0, true, true);
    await press('pond', 2530);
    await film('pond-walkthrough', async () => {
      await pause(720);
      await press('boat');
      await still(p);
      await pause(680);
      await press('quiet-country', 530);
      await p.keyboard.down('w');
      await pause(2360);
      await shot(p, 'photo-boat-hands');
      await pause(1050);
      await p.keyboard.up('w');
      await pause(650);
      await press('show', 440);
      await press('boat-view', 460);
      await p.keyboard.down('w');
      await pause(1790);
      await shot(p, 'photo-boat-third');
      await pause(1400);
      await p.keyboard.up('w');
      await press('sprinkle', 355);
      await shot(p, 'photo-boat-toss');
      await pause(1300);
      await sweep(316, 76, 1590);
      await p.mouse.wheel(0, -365);
      await pause(600);
      await press('sprinkle', 306);
      await shot(p, 'photo-boat-side');
      await pause(1780);
      await press('boat-view', 730);
      await press('boat');
      await still(p);
      await pause(830);
    });
    await close();
    return;
  }
  if (mode === 'country') {
    const { p, press, film, sweep, close } = await landscape(false, 0, true, true);
    await pause(2690);
    await shot(p, 'photo-country-hud');
    await press('scenery', 2550);
    await shot(p, 'photo-country-walk');
    await press('show');
    await press('farm', 350);
    await press('crouch');
    await press('quiet-country', 2550);
    await film('pasture', async () => {
      await sweep(103, -45, 1890);
      await sweep(-204, 23, 3030);
      await pause(430);
    });
    await press('show');
    await press('residents');
    await press('animal-prev');
    await press('ride', 3050);
    await film('canter', async () => {
      await p.keyboard.down('w');
      await pause(930);
      await press('ride-view', 550);
      await p.keyboard.up('w');
      await press('gait');
      await press('ride-quiet', 510);
      await sweep(351, -12, 2250);
      await pause(490);
      await shot(p, 'photo-country-ride');
      await sweep(-332, 21, 2010);
      await p.keyboard.down('w');
      await pause(1710);
      await p.keyboard.up('w');
      await pause(510);
    });
    await press('show');
    await press('dismount');
    await press('return-garden');
    await press('pond', 2760);
    await press('quiet-country', 2500);
    await shot(p, 'photo-country-bank');
    await press('show');
    await press('boat');
    await press('quiet-country', 2820);
    await film('rowing', async () => {
      await p.keyboard.down('w');
      await pause(2600);
      await p.keyboard.up('w');
      await sweep(-210, -47, 2360);
      await shot(p, 'photo-country-boat');
      await pause(1760);
    });
    await press('show');
    await press('return-garden');
    await press('cabin', 2500);
    await press('cabin-next', 2700);
    await shot(p, 'photo-country-cabin');
    await film('resting', async () => {
      await pause(1125);
      await press('rest', 1380);
      await press('quiet-country');
      await sweep(-79, 10, 2180);
      await shot(p, 'photo-country-rest');
      await sweep(124, -17, 2280);
    });
    await close();
    return;
  }
  if (mode === 'all' || mode === 'raw' || mode === 'smoke') {
    const { p, press, turn, film, sweep, locate, close } = await landscape(false, 4);
    await locate();
    await turn('seek');
    await pause(530);
    await film('picking', async () => {
      await pause(570);
      await sweep(82, 18, 910);
      await pause(300);
      await press('pick-0', 780);
      await wait(p, 'picked', 1);
      await press('pick-1', 750);
      await wait(p, 'picked', 2);
      if (mode === 'smoke') return;
      for (let j = 2; j < 10; j++) {
        await turn('seek');
        await pause(j % 2 ? 485 : 635);
        await press('pick-' + j);
        await wait(p, 'picked', j + 1);
        await pause(540);
        await still(p);
      }
      await pause(480);
      await turn('whole');
      await sweep(228, 53, 1350);
      await turn('bug');
      await pause(770);
      await sweep(65, 33, 1240);
      await pause(720);
      await turn('next');
      await pause(820);
      await turn('seek');
      await pause(480);
      await sweep(-88, 50, 1230);
      await press('pick-0', 840);
      await wait(p, 'picked', 11);
      await turn('whole');
      await pause(1050);
    });
    await close();
  }
  if (takeShots) {
    const { p, press, turn, photo, sweep, locate, close } = await landscape(false);
    await locate();
    await turn('seek');
    await photo('cherry');
    await turn('next');
    await sweep(105, 42);
    await photo('peach');
    await turn('seek');
    await photo('fruit');
    await turn('next');
    await turn('seek');
    await photo('blossom');
    await turn('bug');
    await photo('leaf');
    await turn('back-walk');
    await wait(p, 'mode', 'walk');
    await close();
    const pet = await landscape(false, 0, true);
    await pet.see(1);
    await pet.press('order-thirsty');
    await wait(pet.p, 'pet', 'drink');
    await pause(1300);
    await pet.photo('dog');
    await pet.press('order-sleep');
    await wait(pet.p, 'pet', 'sleep');
    await pause(1780);
    await pet.photo('nap');
    await pet.close();
    const cat = await landscape(false, 0, 'cat');
    await cat.see(0);
    await cat.press('order-sit', 1470);
    await cat.sweep(-98, 24, 610);
    await cat.photo('cat');
    await cat.press('pet-0', 185);
    await cat.photo('petting');
    await cat.close();
    const sky = await landscape(false, 0, false, true);
    await sky.photo('walk');
    await sky.press('light');
    await sky.sweep(0, 123, 1080);
    await pause(1880);
    await sky.photo('stars');
    await sky.close();
    console.log('STILLS_READY');
  }
  if (mode === 'all' || mode === 'wide') {
    const { p, turn, press, quiet, film, sweep, locate, close } = await landscape(
      true,
      0,
      false,
      true,
    );
    await quiet();
    await film('lane', async () => {
      await pause(470);
      await p.keyboard.down('w');
      await sweep(-115, 16, 1820);
      await p.keyboard.up('w');
      await sweep(57, -20, 1440);
      await pause(520);
    });
    await p.keyboard.press('h');
    await locate();
    await turn('seek');
    await film('apple', async () => {
      await pause(410);
      await sweep(-159, 49, 1830);
      await press('pick-0', 1040);
      await turn('whole');
      await pause(630);
    });
    await turn('next');
    await turn('next');
    await turn('seek');
    await quiet();
    await film('petals', async () => {
      await pause(180);
      await sweep(198, -11, 3240);
      await pause(660);
    });
    await close();
    const animals = await landscape(true, 0, true);
    await animals.see(1);
    await animals.press('order-thirsty');
    await wait(animals.p, 'pet', 'drink');
    await animals.quiet();
    await animals.film('lapping', async () => {
      await animals.sweep(96, 6, 2460);
      await pause(1380);
    });
    await animals.p.keyboard.press('h');
    await animals.film('return', async () => {
      await animals.press('order-fetch');
      await wait(animals.p, 'pet', 'drop');
      await pause(1620);
    });
    await animals.close();
    const cat = await landscape(true, 0, 'cat');
    await cat.see(0);
    await cat.press('order-sit', 720);
    await cat.film('cat', async () => {
      await cat.sweep(-130, -18, 1650);
      await cat.press('pet-0', 760);
      await cat.sweep(73, 10, 1340);
      await pause(230);
    });
    await cat.close();
    const sky = await landscape(true, 4, false, true);
    await sky.press('light');
    await sky.sweep(-63, 66);
    await sky.quiet();
    await sky.film('night', async () => {
      await sky.sweep(148, 51, 4070);
      await pause(690);
    });
    await sky.close();
  }
}
