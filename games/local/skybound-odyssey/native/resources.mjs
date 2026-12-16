import { GAME } from '../src/invites.mjs';

export function resources(sdk, config) {
  const loading = new Map();
  function load(name) {
    if (!name || !config.packages.includes(name)) return Promise.resolve();
    if (loading.has(name)) return loading.get(name);
    const p = new Promise((resolve, reject) => {
      if (!sdk.loadSubpackage && !sdk.loadSubPackage)
        return reject(Error('请升级客户端以加载画卷分包'));
      (sdk.loadSubpackage ?? sdk.loadSubPackage).call(sdk, {
        name,
        success: resolve,
        fail: () => reject(Error('画卷分包加载失败 · ' + name)),
      });
    }).catch((e) => {
      loading.delete(name);
      throw e;
    });
    loading.set(name, p);
    return p;
  }
  async function image(path) {
    const asset = config.assets[path];
    if (!asset) throw Error('未找到画卷 · ' + path);
    await load(asset.split('/')[0]);
    return new Promise((resolve, reject) => {
      const img = sdk.createImage();
      img.onload = () => resolve(img);
      img.onerror = () => reject(Error('画卷未能打开 · ' + path));
      img.src = asset;
    });
  }
  return { load, image };
}
export function nativeArchive(sdk) {
  function read(key) {
    const raw = sdk.getStorageSync(GAME + ':' + key);
    return raw ? JSON.parse(raw) : null;
  }
  return {
    storage: {
      read,
      write(key, value, version) {
        const prev = read(key);
        if ((prev?.version ?? null) !== version) throw Error('存档已更新');
        const record = { version: String(Number(version || 0) + 1), value };
        sdk.setStorageSync(GAME + ':' + key, JSON.stringify(record));
        return record;
      },
    },
  };
}
export function softKeyboard(sdk, changed) {
  let request;
  function end(value = null) {
    if (!request) return;
    const was = request;
    request = null;
    sdk.offKeyboardConfirm?.(confirm);
    sdk.offKeyboardComplete?.(complete);
    sdk.offKeyboardInput?.(input);
    sdk.hideKeyboard?.({});
    changed();
    was.resolve(value);
  }
  function input(e) {
    if (request) {
      request.value = e.value || '';
      changed();
    }
  }
  function confirm(e) {
    end((e.value ?? request?.value ?? '').trim());
  }
  function complete() {
    end();
  }
  function ask(title, value = '', limit = 16, secret = false) {
    if (request) return Promise.resolve(null);
    if (!sdk.showKeyboard || !sdk.onKeyboardConfirm) throw Error('此设备暂不支持输入');
    return new Promise((resolve) => {
      request = { resolve, title, value, secret };
      sdk.onKeyboardConfirm(confirm);
      sdk.onKeyboardComplete?.(complete);
      sdk.onKeyboardInput?.(input);
      sdk.showKeyboard({
        defaultValue: value,
        maxLength: limit,
        multiple: false,
        confirmHold: false,
        confirmType: 'done',
        fail: () => end(),
      });
      changed();
    });
  }
  return {
    ask,
    end,
    get request() {
      return request;
    },
  };
}
