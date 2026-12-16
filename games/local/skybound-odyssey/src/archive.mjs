import { ROUTES, routeById } from './content.mjs';
import { restoreWallet, rewardRun } from './progression.mjs';
import { score } from './flight.mjs';

const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
export function readProgress(source, reduced = false) {
  const raw = source ?? {};
  const completed = [],
    records = {};
  for (const route of ROUTES) {
    if (
      route.id !== 'endless' &&
      Array.isArray(raw.completed) &&
      raw.completed.includes(route.id) &&
      (!route.unlock || completed.includes(route.unlock))
    )
      completed.push(route.id);
    records[route.id] = count(raw.records?.[route.id]);
  }
  return {
    version: 3,
    localId: /^[A-F0-9]{10}$/.test(raw.localId) ? raw.localId : '',
    wallet: restoreWallet(raw.wallet),
    nickname: typeof raw.nickname === 'string' ? raw.nickname.slice(0, 16) : '山间旅人',
    guides: Array.isArray(raw.guides)
      ? raw.guides.filter((item) => typeof item === 'string').slice(-1000)
      : [],
    tint: ['gold', 'sea', 'rose'].includes(raw.tint) ? raw.tint : 'gold',
    transitions: raw.transitions !== false,
    leftHand: !!raw.leftHand,
    sensitivity: [0.75, 1, 1.3].includes(raw.sensitivity) ? raw.sensitivity : 1,
    completed,
    records,
    bestDistance: count(raw.bestDistance),
    bestScore: count(raw.bestScore),
    runs: count(raw.runs),
    music: raw.music !== false,
    sound: raw.sound !== false,
    motion: raw.motion === true,
    tilt: raw.tilt === true,
    reduced: typeof raw.reduced === 'boolean' ? raw.reduced : reduced,
    seen: count(raw.seen),
    throttleTilt: raw.throttleTilt !== false,
  };
}
export const unlocked = (progress, route) =>
  !route.unlock || progress.completed.includes(route.unlock);
export function finish(progress, run, at = Date.now()) {
  if (run.settled || run.practice || run.status === 'playing' || !unlocked(progress, run.route))
    return false;
  run.settled = true;
  if (!run.online) run.gain = rewardRun(progress.wallet, run, at);
  const id = run.route.id;
  progress.runs++;
  progress.bestDistance = Math.max(progress.bestDistance, Math.floor(run.d));
  progress.bestScore = Math.max(progress.bestScore, score(run));
  run.newRecord = score(run) > progress.records[id];
  progress.records[id] = Math.max(progress.records[id], score(run));
  if (run.status === 'complete' && id !== 'endless' && !progress.completed.includes(id))
    progress.completed.push(id);
  return true;
}
export function nextFlight(run) {
  return (
    ROUTES.find((r) => r.unlock === run.route.id) ??
    (run.route.id === 'wavecrest' ? routeById('endless') : null)
  );
}

// A single record is read and conditionally replaced in one IndexedDB transaction.
// Never write through a failed load or claim an in-memory update is durable.
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('skybound-odyssey', 1);
    let abandoned = false;
    const timer = setTimeout(() => {
      abandoned = true;
      reject(Error('存档读取超时'));
    }, 3000);
    request.onupgradeneeded = () => request.result.createObjectStore('saves');
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error);
    };
    request.onblocked = () => {
      abandoned = true;
      clearTimeout(timer);
      reject(Error('请关闭其它窗口再读取存档'));
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      const db = request.result;
      if (abandoned) return db.close();
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}
export function localHost() {
  let connection;
  async function access(key, value, version) {
    const db = await (connection ??= openDatabase());
    return new Promise((resolve, reject) => {
      const write = value !== undefined;
      const tx = db.transaction('saves', write ? 'readwrite' : 'readonly');
      const saves = tx.objectStore('saves');
      const query = saves.get(key);
      let record,
        conflict = false;
      query.onsuccess = () => {
        record = query.result ?? null;
        if (!write) return;
        if (version !== undefined && (record?.version ?? null) !== version) {
          conflict = true;
          tx.abort();
          return;
        }
        record = { version: String(Number(record?.version ?? 0) + 1), value };
        saves.put(record, key);
      };
      tx.oncomplete = () => resolve(record);
      tx.onabort = () => reject(conflict ? Error('另一窗口已更新存档') : tx.error);
    });
  }
  return {
    storage: {
      async read(key) {
        const saved = await access(key);
        if (saved !== null || key !== 'progress') return saved;
        const legacy = JSON.parse(localStorage.getItem('skybound-odyssey:host:' + key) ?? 'null');
        if (legacy === null) return null;
        if (!legacy.value || legacy.value.version !== 1) throw Error('无法识别旧存档');
        return { version: null, value: legacy.value };
      },
      write: access,
    },
    close() {
      connection?.then(
        (db) => db.close(),
        () => {},
      );
    },
  };
}
export async function openArchive(host, onWarning, reduced, key = 'progress') {
  let record = null,
    disabled = false,
    queue = Promise.resolve();
  const fail = () => {
    disabled = true;
    onWarning('本机存档不可用，进度仅保留到关闭页面');
  };
  try {
    record = await host.storage.read(key);
    if (
      record &&
      (![1, 2, 3].includes(record.value?.version) ||
        (record.value?.version === 3 && record.value.wallet?.version !== 1))
    )
      throw Error('Unknown save');
  } catch {
    record = null;
    fail();
  }
  const progress = readProgress(record?.value, reduced);
  function save() {
    const copy = JSON.parse(JSON.stringify(progress));
    queue = queue
      .then(async () => {
        if (disabled) return false;
        record = await host.storage.write(key, copy, record?.version ?? null);
        return true;
      })
      .catch(fail);
    return queue;
  }
  return { progress, save, close: () => queue.then(() => host.close?.()) };
}
