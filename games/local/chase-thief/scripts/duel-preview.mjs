// Both players can use one browser. Each origin owns a separate IndexedDB.
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { fixture } from '../../../../platforms/creator-club/tests/fixture.mjs';
import { createStaticServer } from '../server.mjs';

export async function startDuelPreview() {
  const club = await fixture();
  const duel = {},
    servers = [];
  async function close() {
    for (const server of servers) {
      server.close();
      server.closeAllConnections();
    }
    await club.close();
  }
  try {
    const origins = [];
    for (let i = 0; i < 2; i++) {
      const server = createStaticServer({ duel });
      servers.push(server);
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      origins.push('http://127.0.0.1:' + server.address().port);
    }
    duel.apiUrl = await club.backend(origins.join(','));
    await club.manage('chase-thief', 4, 76);
    return { urls: origins.map((origin) => origin + '/?dev=0'), api: new URL(duel.apiUrl), close };
  } catch (error) {
    await close();
    throw error;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const preview = await startDuelPreview();
  console.log('晴港双人演练 · 仅本机');
  preview.urls.forEach((url, i) => console.log('玩家 ' + (i + 1) + '  ' + url));
  console.log('在两个窗口分别打开。好友 → 在线 → 邀请竞速，另一个窗口从信箱接受约战，双方点准备。');
  console.log('临时库中附有测试补给。按 Ctrl+C 关闭并清理本次演练。');
  await Promise.race(['SIGINT', 'SIGTERM'].map((signal) => once(process, signal)));
  await preview.close();
}
