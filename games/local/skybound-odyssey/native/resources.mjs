import { GAME } from '../src/invites.mjs';

function imageFailure(e) {
  // Never print an image's base64 data or the SDK event object.
  const message = e?.errMsg || e?.detail?.errMsg || e?.message || (typeof e === 'string' ? e : '');
  return String(message || '未返回错误详情')
    .replace(/data:image\/[^\s]+/gi, '[图片]')
    .slice(0, 120);
}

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
        fail: (e) => reject(Error('画卷分包加载失败 · ' + name + ' · ' + imageFailure(e))),
      });
    }).catch((e) => {
      loading.delete(name);
      throw e;
    });
    loading.set(name, p);
    return p;
  }
  function decode(src) {
    return new Promise((resolve, reject) => {
      const img = sdk.createImage();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }
  async function image(path) {
    const asset = config.assets[path];
    if (!asset) throw Error('未找到画卷 · ' + path);
    const group = asset.split('/')[0];
    await load(group);
    try {
      return await decode(asset);
    } catch (e) {
      const reason = imageFailure(e);
      const pack = config.packages.includes(group) ? group : '主包';
      console.warn('[无界滑行] 图片载入失败', pack, asset, reason);
      if (config.platform !== 'wechat' || !sdk.getFileSystemManager)
        throw Error('画卷未能打开 · ' + asset + ' · ' + reason);
      // Some clients can read the packaged file but fail to resolve an
      // Image.src path. Retry once with the bytes in memory, without a
      // download, a cache file or another subpackage request.
      let data;
      try {
        data = await new Promise((resolve, reject) =>
          sdk.getFileSystemManager().readFile({
            filePath: asset,
            encoding: 'base64',
            success: ({ data }) => resolve(data),
            fail: reject,
          }),
        );
        if (!data) throw Error('空文件');
      } catch (readError) {
        throw Error('读取画卷失败 · ' + pack + ' · ' + asset + ' · ' + imageFailure(readError));
      }
      const type = asset.endsWith('.png') ? 'png' : 'jpeg';
      try {
        return await decode('data:image/' + type + ';base64,' + data);
      } catch (decodeError) {
        throw Error('解码画卷失败 · ' + pack + ' · ' + asset + ' · ' + imageFailure(decodeError));
      }
    }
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
