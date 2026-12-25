// Scoped to the dedicated browser URL, never registered on a portal root,
// another game, or inside an embedded platform. Removal only affects this kit.
export function offlineKit() {
  try {
    if (!isSecureContext || self.top !== self || !navigator.serviceWorker || !self.caches) return;
    const base = new URL('./', location.href);
    if (!base.pathname.endsWith('/letters-words2/')) return;
    const manager = navigator.serviceWorker;
    const url = new URL('ciyu-offline.js', base).href;
    const prefix = 'ciyu-shell:' + base.pathname + ':';
    function own(reg) {
      return (
        !!reg &&
        reg.scope === base.href &&
        [reg.active, reg.waiting, reg.installing].filter(Boolean).every((w) => w.scriptURL === url)
      );
    }
    async function status() {
      const reg = await manager.getRegistration(base.href);
      if (reg && !own(reg)) return;
      const installed = !!reg?.active && (await caches.keys()).some((id) => id.startsWith(prefix));
      return {
        installed,
        bytes: Number('0005018976'),
        offline: document.documentElement.dataset.offline === 'true',
      };
    }
    async function enable() {
      const current = await manager.getRegistration(base.href);
      if (current && !own(current)) throw Error('此页面已由其他应用管理');
      try {
        const reg = await manager.register(url, { scope: base.href, updateViaCache: 'none' });
        if (!own(reg)) throw Error();
        const worker = reg.installing || reg.waiting;
        if (worker)
          await new Promise((resolve, reject) => {
            const check = () => {
              if (worker.state === 'activated' || worker.state === 'redundant') {
                worker.removeEventListener('statechange', check);
                if (worker.state === 'activated') resolve();
                else reject();
              }
            };
            worker.addEventListener('statechange', check);
            check();
          });
        if (!(await status())?.installed) throw Error();
      } catch {
        throw Error('下载未完成，请检查网络和剩余空间后重试');
      }
    }
    async function remove() {
      const reg = await manager.getRegistration(base.href);
      if (own(reg)) await reg.unregister();
      for (const id of await caches.keys()) if (id.startsWith(prefix)) await caches.delete(id);
    }
    return { status, enable, remove };
  } catch {
    return;
  }
}
