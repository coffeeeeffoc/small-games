// Two-phase, copy-on-write index. Changed records rotate independently of large decks.
// Prefer the host file store. A small SDK value is used only to publish the committed index.
export function nativeProgress(sdk) {
  const prefix = 'ciyu.v2.',
    indexKey = prefix + 'manifest';
  let index = {},
    blocked = false;
  const saved = Object.create(null),
    records = Object.create(null);
  let fs;
  try {
    fs = sdk.getFileSystemManager?.();
  } catch {}
  const dir = sdk.env?.USER_DATA_PATH;
  const canFile = dir && fs?.writeFileSync && fs.readFileSync && fs.unlinkSync;
  const kind = /^(?:profile|bag|activeDeck|custom|run|words-(?:[0-9]|[1-3][0-9]|4[0-7]))$/;
  const read = (ref, name) => {
    if (
      !kind.test(name) ||
      !Number.isSafeInteger(ref?.seq) ||
      ref.seq <= 0 ||
      (ref.file || ref.key) !== prefix + name + '.' + ref.seq
    )
      throw new Error('档案索引无效');
    if (ref.file) {
      if (!canFile || !/^ciyu\.v2\.[a-zA-Z0-9.-]+$/.test(ref.file))
        throw new Error('档案文件不可读');
      return JSON.parse(fs.readFileSync(dir + '/' + ref.file, 'utf8'));
    }
    if (!Number.isInteger(ref.parts) || ref.parts < 1 || ref.parts > 512)
      throw new Error('档案分块无效');
    let raw = '';
    for (let i = 0; i < ref.parts; i++) raw += sdk.getStorageSync(ref.key + '.' + i);
    return JSON.parse(raw);
  };
  function remove(ref) {
    try {
      if (ref.file) fs.unlinkSync(dir + '/' + ref.file);
      else for (let i = 0; i < ref.parts; i++) sdk.removeStorageSync?.(ref.key + '.' + i);
    } catch {
      /* A stale, unreferenced page never overrides the latest manifest. */
    }
  }
  function save(key, value) {
    const raw = JSON.stringify(value);
    if (canFile && raw.length > 4096) {
      try {
        fs.writeFileSync(dir + '/' + key, raw, 'utf8');
        return { file: key };
      } catch {
        /* Try chunked host storage. */
      }
    }
    const ref = { key, parts: 0 };
    try {
      // Avoid splitting surrogate pairs and stay below per-key byte limits.
      for (let pos = 0; pos < raw.length; ) {
        let end = Math.min(raw.length, pos + 120000);
        if (end < raw.length && /[\uD800-\uDBFF]/.test(raw[end - 1])) end--;
        sdk.setStorageSync(key + '.' + ref.parts, raw.slice(pos, end));
        ref.parts++;
        pos = end;
      }
      return ref;
    } catch (e) {
      remove(ref);
      throw e;
    }
  }
  try {
    const text = sdk.getStorageSync(indexKey);
    if (!sdk.setStorageSync) throw new Error('没有存储能力');
    if (text) index = JSON.parse(text);
    for (const [k, ref] of Object.entries(index)) {
      try {
        const value = read(ref, k);
        if (k.startsWith('words-')) Object.assign(records, value);
        else saved[k] = value;
      } catch {
        blocked = true;
      }
    }
  } catch {
    blocked = true;
  }
  const bucket = (w) => 'words-' + [...w].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 48, 0);
  const store = {
    saved,
    records,
    notice: blocked ? '本机存储不可用，保留原档，本次仅在内存练习' : '',
    async commit(data, updates = []) {
      if (blocked) return false;
      const next = { ...index },
        group = { ...data };
      const changed = new Set(updates.map((r) => bucket(r.entry.word)));
      for (const key of changed) group[key] = Object.create(null);
      if (changed.size) {
        for (const [word, r] of Object.entries(records)) {
          const key = bucket(word);
          if (changed.has(key)) group[key][word] = r;
        }
        for (const r of updates) group[bucket(r.entry.word)][r.entry.word] = r;
      }
      try {
        for (const [k, v] of Object.entries(group)) {
          if (!kind.test(k)) throw new Error('存储项异常');
          const seq = (index[k]?.seq || 0) + 1;
          next[k] = { ...save(prefix + k + '.' + seq, v), seq };
        }
        sdk.setStorageSync(indexKey, JSON.stringify(next));
      } catch {
        for (const k of Object.keys(group)) if (next[k] && next[k] !== index[k]) remove(next[k]);
        blocked = true;
        store.notice = '空间不足，原档未改动，本次仅在内存练习';
        return false;
      }
      for (const k of Object.keys(group)) if (index[k]) remove(index[k]);
      index = next;
      return true;
    },
    async info() {
      return { host: sdk.getStorageInfoSync?.(), file: !!canFile };
    },
  };
  return store;
}
