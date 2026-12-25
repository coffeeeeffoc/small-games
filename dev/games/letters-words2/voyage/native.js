import { archiveLimit } from './backup.js';
import { Voyage } from './controller.js';
import { Paper } from './paper.js';
import { nativeAudio } from './native-audio.js';
import { nativeProgress } from './cache-native.js';
import { invitation } from './community.js';

export function nativeVoyage(sdk, config, library, callbacks) {
  const store = nativeProgress(sdk);
  const art = {};
  let keyboard, frame;
  function finish(value) {
    const field = keyboard;
    keyboard = null;
    if (field) {
      field.resolve(typeof value === 'string' ? value.slice(0, field.limit) : null);
      try {
        sdk.hideKeyboard?.({});
      } catch {}
    }
  }
  function ask({ title, value, limit, multi, secret }) {
    finish(null);
    return new Promise((resolve, reject) => {
      if (!sdk.showKeyboard || !sdk.onKeyboardConfirm || !sdk.offKeyboardConfirm)
        throw new Error('当前设备不支持输入');
      const field = (keyboard = { resolve, limit });
      app.message(title, 4500);
      try {
        sdk.showKeyboard({
          defaultValue: value,
          maxLength: limit,
          multiple: multi,
          confirmType: 'done',
          confirmHold: false,
          ...(secret ? { password: true } : {}),
          fail: () => {
            if (keyboard === field) {
              keyboard = null;
              reject(new Error('无法打开键盘，请重试'));
            }
          },
        });
      } catch (e) {
        keyboard = null;
        reject(e);
      }
    });
  }
  const sound = nativeAudio(sdk);
  const app = new Voyage({
    store,
    ask,
    sound,
    development: config.development === true,
    catalog: () => library.shelf(),
    read: (book) => library.book(book),
    voiceKeys: sound.voiceKeys,
    cacheInfo: async () => ({ ...(await store.info()), count: sound.voiceKeys().size }),
    clearCache: async () => {
      library.clear();
      sound.clearVoices();
    },
    online: () => config.services,
    ads: () => config.ads || globalThis.SmallGamesRewardAds,
    vibrate: () => {
      try {
        sdk.vibrateShort?.({ type: 'light' });
      } catch {}
    },
    async shareRoom(code) {
      if (sdk.shareAppMessage) {
        sdk.shareAppMessage({
          title: '来词屿比一场同题赛',
          query: 'game=letters-words2&room=' + code,
        });
        return;
      }
      if (!sdk.setClipboardData) throw new Error('分享不可用');
      await new Promise((success, fail) => sdk.setClipboardData({ data: code, success, fail }));
      return '房号已复制';
    },
    pickArchive: sdk.chooseMessageFile
      ? () =>
          new Promise((resolve, reject) => {
            sdk.chooseMessageFile({
              count: 1,
              type: 'file',
              extension: ['json'],
              fail: () => resolve(null),
              success: (res) => {
                try {
                  const file = res.tempFiles?.[0];
                  if (!file?.path || !Number.isFinite(file.size) || file.size > archiveLimit)
                    throw new Error('文件无效');
                  resolve(sdk.getFileSystemManager().readFileSync(file.path, 'utf8'));
                } catch (e) {
                  reject(e);
                }
              },
            });
          })
      : undefined,
    async backup(data) {
      const filePath = sdk.env?.USER_DATA_PATH + '/ciyu-backup.json';
      if (!sdk.env?.USER_DATA_PATH || !sdk.shareFileMessage) throw new Error('文件分享不可用');
      const fs = sdk.getFileSystemManager();
      fs.writeFileSync(filePath, JSON.stringify(data), 'utf8');
      await new Promise((success, fail) =>
        sdk.shareFileMessage({ filePath, fileName: '词屿学习档案.json', success, fail }),
      );
    },
    ...callbacks,
  });
  function stopFrame() {
    clearTimeout(frame);
    frame = null;
  }
  return {
    app,
    load() {
      app.club.resumeOrder();
      for (const name of ['coast', 'stamps', 'almanac']) {
        try {
          const img = sdk.createImage?.();
          if (!img) continue;
          img.onload = () => {
            if (app.live) {
              art[name] = img;
              app.paint();
            }
          };
          img.onerror = () => {};
          img.src = 'assets/ui/' + name + '.webp';
        } catch {
          /* The controls remain usable on image-less hosts. */
        }
      }
    },
    banner(ctx, area, x, y, w, h) {
      const paper = new Paper(ctx, { ...area, art }, app);
      paper.artBox(x, y, w, h);
    },
    draw(ctx, area) {
      const layout = app.draw(ctx, { ...area, art });
      if (layout.animated && !frame)
        frame = setTimeout(() => {
          frame = null;
          app.paint();
        }, 24);
      return layout;
    },
    get editing() {
      return !!keyboard;
    },
    finish,
    invite(query) {
      const code = invitation(query);
      if (code) {
        app.club.invite = code;
        if (app.page === 'home') app.go('invite');
        else app.message('收到好友邀请，可在对战码头查看');
        return true;
      }
      return false;
    },
    hide() {
      finish(null);
      stopFrame();
      app.hide();
    },
    dispose() {
      finish(null);
      stopFrame();
      app.dispose();
      for (const image of Object.values(art)) image.onload = image.onerror = null;
    },
  };
}
