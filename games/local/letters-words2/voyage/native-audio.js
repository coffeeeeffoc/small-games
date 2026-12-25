import { mirror } from './resources.js';
import { feedbackPort } from './audio.js';

export function nativeAudio(sdk) {
  const fx = feedbackPort((src) => {
    const a = sdk.createInnerAudioContext();
    a.src = src;
    a.volume = 0.52;
    a.onError?.(() => {});
    return { play: () => a.play(), stop: () => a.stop(), dispose: () => a.destroy() };
  });
  const dir = sdk.env?.USER_DATA_PATH;
  let fs, download;
  try {
    fs = sdk.getFileSystemManager?.();
  } catch {}
  const enabled = !!(
    mirror &&
    dir &&
    sdk.downloadFile &&
    fs?.readdirSync &&
    fs?.copyFileSync &&
    fs?.statSync &&
    fs?.unlinkSync
  );
  const filename = (word) => dir + '/ciyu-en-us-' + word + '.mp3';
  const voiceKeys = () => {
    const result = new Set();
    if (enabled)
      for (const name of fs.readdirSync(dir)) {
        const match = /^ciyu-en-us-([a-z]+|f[1-9]\d{0,10})\.mp3$/.exec(name);
        if (match) result.add(match[1]);
      }
    return result;
  };
  const valid = (name) => {
    try {
      const n = fs.statSync(name).size;
      return n > 100 && n <= 500000;
    } catch {
      return false;
    }
  };
  async function cache(r, id) {
    if (
      !enabled ||
      !/^(?:[a-z]+|f[1-9]\d{0,10})$/.test(r.key) ||
      !r.urls[0].startsWith(mirror + '/voice/')
    )
      return null;
    const target = filename(r.key);
    if (valid(target)) return target;
    return new Promise((done) => {
      let settled = false;
      const settle = (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (download === abort) download = null;
        done(value);
      };
      let req;
      const abort = () => {
        settle(null);
        try {
          req?.abort?.();
        } catch {}
      };
      const timer = setTimeout(abort, 7000);
      download = abort;
      try {
        req = sdk.downloadFile({
          url: r.urls[0],
          timeout: 6500,
          fail: () => settle(null),
          success: (response) => {
            const path = response?.tempFilePath;
            if (settled || id !== serial || response.statusCode !== 200 || !path || !valid(path))
              return settle(null);
            try {
              fs.copyFileSync(path, target);
              settle(target);
            } catch {
              settle(null);
            }
          },
        });
      } catch {
        settle(null);
      }
    });
  }
  let voice,
    serial = 0,
    timeout,
    resolve;
  function stop() {
    serial++;
    download?.();
    clearTimeout(timeout);
    resolve?.();
    resolve = null;
    if (voice) {
      voice.stop();
      voice.destroy();
      voice = null;
    }
  }
  return {
    fx,
    stop,
    voiceKeys,
    clearVoices() {
      stop();
      for (const word of voiceKeys()) fs.unlinkSync(filename(word));
    },
    preload: enabled
      ? async (records, progress) => {
          stop();
          const id = serial;
          let ready = 0;
          for (const [index, r] of records.entries()) {
            if (id !== serial) break;
            if (await cache(r, id)) ready++;
            if (id !== serial) break;
            progress(index + 1, records.length);
          }
          return ready;
        }
      : undefined,
    async speak(rec, slow, ended, failed) {
      stop();
      const id = serial;
      const cached = rec.local || (enabled && (await cache(rec, id)));
      if (id !== serial) return;
      return new Promise((done, reject) => {
        resolve = done;
        const paths = rec.local ? [rec.local] : cached ? [cached, ...rec.urls] : rec.urls;
        function play(i) {
          if (id !== serial) return;
          if (!sdk.createInnerAudioContext || !paths[i]) {
            reject(new Error('朗读不可用，可重试或切换文字题'));
            failed?.();
            return;
          }
          const a = (voice = sdk.createInnerAudioContext());
          const fail = () => {
            if (voice !== a || id !== serial) return;
            clearTimeout(timeout);
            voice = null;
            a.destroy();
            if (cached && !rec.local && !i)
              try {
                fs.unlinkSync(cached);
              } catch {}
            play(i + 1);
          };
          a.onError?.(fail);
          a.onPlay?.(() => {
            if (voice === a) {
              clearTimeout(timeout);
              done();
            }
          });
          a.onEnded?.(() => {
            if (voice === a) {
              clearTimeout(timeout);
              done();
              ended?.();
            }
          });
          if (a.onPlay) timeout = setTimeout(fail, 7000);
          try {
            a.src = paths[i];
            if (slow && 'playbackRate' in a) a.playbackRate = 0.8;
            a.play();
            if (!a.onPlay) done();
          } catch {
            fail();
          }
        }
        play(0);
      });
    },
    dispose() {
      stop();
      fx.dispose();
    },
  };
}
