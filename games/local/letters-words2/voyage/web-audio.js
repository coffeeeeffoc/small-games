import { mirror } from './resources.js';
import { feedbackPort } from './audio.js';
import { bankEnabled, bankPlan, bankOrder, clipFromBank, hasBank } from './reading-bank.js';

export function webAudio(store) {
  const fx = feedbackPort((src) => {
    const a = new Audio(src);
    a.volume = 0.52;
    const stop = () => {
      a.pause();
      a.currentTime = 0;
    };
    return {
      play: () => a.play()?.catch(() => {}),
      stop,
      dispose: () => {
        stop();
        a.removeAttribute('src');
      },
    };
  });
  let voice,
    url,
    serial = 0,
    task;
  function stop() {
    serial++;
    task?.abort();
    task = null;
    if (voice) {
      voice.pause();
      voice.removeAttribute('src');
      voice = null;
    }
    if (url) {
      URL.revokeObjectURL(url);
      url = null;
    }
  }
  async function blobFor(rec, id, preload = false) {
    let value;
    try {
      value = await store.sound(rec.key);
    } catch {}
    if (value?.size > 0) return value;
    const packaged = hasBank(rec.key);
    const sources = packaged
      ? [null, ...(mirror ? [rec.urls[0]] : [])]
      : preload
        ? rec.urls.slice(0, 1)
        : rec.urls;
    for (const src of sources) {
      if (id !== serial) return;
      const ctrl = (task = new AbortController());
      const timer = setTimeout(() => ctrl.abort(), 6500);
      try {
        let file;
        if (src === null) file = await clipFromBank(rec.key, ctrl.signal);
        else {
          const res = await fetch(src, {
            signal: ctrl.signal,
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
          });
          if (!res.ok) continue;
          file = await res.blob();
        }
        if (!file || file.size < 80 || file.size > 500000 || !file.type.startsWith('audio/'))
          continue;
        if (id !== serial) return;
        const saved = await store.sound(rec.key, file).then(
          () => true,
          () => false,
        );
        if (preload && !saved) return;
        return file;
      } catch {
        /* Try the next confirmed public source. */
      } finally {
        clearTimeout(timer);
      }
    }
  }
  // Commit each verified segment in its own transaction. A cancellation, quota
  // error or dropped connection leaves earlier segments intact for the next run.
  async function savePlan(plan, progress) {
    stop();
    const id = serial;
    let ready = 0,
      failures = 0;
    for (const keys of plan.groups.values()) {
      if (id !== serial) break;
      const ctrl = (task = new AbortController());
      const timer = setTimeout(() => ctrl.abort(), 10000);
      const pairs = [];
      try {
        for (const key of keys) {
          const blob = await clipFromBank(key, ctrl.signal);
          if (id !== serial) return ready;
          if (!blob || ctrl.signal.aborted) break;
          pairs.push([key, blob]);
        }
      } catch {
        // Skip this bank, leaving all of its missing keys eligible for retry.
      } finally {
        clearTimeout(timer);
      }
      if (id !== serial) break;
      if (pairs.length === keys.length) {
        try {
          await store.saveReadings(pairs);
        } catch (error) {
          throw Error(
            error?.name === 'QuotaExceededError'
              ? '空间不足，已保存的读音会保留。清理空间后可续传'
              : '无法写入读音缓存，已保存的读音会保留',
          );
        }
        ready += keys.length;
        failures = 0;
      } else if (++failures >= 3) {
        throw Error('连续下载失败，检查网络后可续传');
      }
      if (id === serial) progress(ready);
    }
    return ready;
  }
  return {
    fx,
    plan: bankEnabled ? bankPlan : undefined,
    savePlan: bankEnabled ? savePlan : undefined,
    stop,
    preload:
      mirror || bankEnabled
        ? async (records, progress) => {
            stop();
            const id = serial;
            let ready = 0;
            const sorted = [...records].sort((a, b) => bankOrder(a).localeCompare(bankOrder(b)));
            for (const [index, r] of sorted.entries()) {
              if (id !== serial) break;
              if (await blobFor(r, id, true)) ready++;
              if (id !== serial) break;
              progress(index + 1, records.length);
            }
            return ready;
          }
        : undefined,
    async speak(rec, slow, ended, failed) {
      stop();
      const id = serial;
      try {
        let src = rec.local;
        if (!src) {
          const blob = await blobFor(rec, id);
          if (serial !== id) return;
          if (!blob) throw new Error();
          src = url = URL.createObjectURL(blob);
        }
        const clip = (voice = new Audio(src));
        if (ended)
          clip.onended = () => {
            if (serial === id) ended();
          };
        if (failed)
          clip.onerror = () => {
            if (serial === id) failed();
          };
        clip.playbackRate = slow ? 0.78 : 1;
        await clip.play();
      } catch {
        if (serial === id) throw new Error('朗读不可用，可重试或切换文字题');
      }
    },
    dispose() {
      stop();
      fx.dispose();
    },
  };
}
