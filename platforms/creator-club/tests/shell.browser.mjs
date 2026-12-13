// Actual Shell + embedded Creator entry through the dev:club Vite proxy.
// Independent HTTPS client joins the same private room on the local Docker stack.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { repo, clubGames, localApi } from '../stage.mjs';
import { phone, startBrowser, eventually, tunnel } from './phone.mjs';
const shell = path.join(repo, 'apps/shell-web');
const vite = createRequire(path.join(shell, 'package.json')).resolve('vite');
const { createServer } = await import(pathToFileURL(vite).href);
const server = await createServer({ root: shell, mode: 'creator-club', logLevel: 'error' });
const browser = await startBrowser();
const has = (key) => (s) => s.hits.some((h) => h.id === key);
async function run(id) {
  const origin = 'http://127.0.0.1:49373';
  const a = await phone(browser, id, { label: 'shell', url: tunnel + id + '/' });
  const b = await phone(browser, id, {
    label: 'shell',
    shell: true,
    url: origin + '/#/games/' + id,
  });
  const evidence = [];
  b.page.on('response', (response) => {
    const url = response.url();
    if (url.startsWith(localApi + '/') && response.status() === 200)
      evidence.push(url.slice(localApi.length));
  });
  const nav = b.page.locator('main[data-creator-club] > nav');
  try {
    await a.enter();
    await a.steps('对局大厅', '创建房间', '设置密码');
    const password = randomBytes(4).toString('hex');
    await a.fill(password, true);
    const room = await a.screen('room');
    await b.enter(
      b.url + '?game=' + id + '&room=' + room.room + '&password=must-not-survive&token=discard',
    );
    const url = new URL(b.surface.url());
    assert.equal(url.origin, origin);
    assert.equal(url.searchParams.get('room'), room.room);
    assert(!url.searchParams.has('password') && !url.searchParams.has('token'));
    assert(a.id && b.id && a.id !== b.id);
    await b.until(has('确认'), 'invitation confirmation');
    await nav.waitFor({ state: 'visible' });
    const bounds = await nav.boundingBox(),
      frame = await b.page.locator('iframe').boundingBox();
    assert(bounds.y + bounds.height <= frame.y + 1, 'navigation covers controls');
    await b.capture('invitation');
    await b.tap('确认');
    await b.fill(password, true);
    const entered = await b.screen('room');
    assert.equal(entered.room, room.room);
    await nav.waitFor({ state: 'hidden' });
    await b.tap('准备');
    await a.tap('准备');
    await a.screen('play');
    await b.screen('play');
    await b.steps('表情', '你好');
    await a.until((s) => s.text.some((t) => t.includes('你好')), 'emote from Shell');
    await b.capture('playing');
    await b.steps('暂停', '退出房间', '确认');
    await b.screen('rooms');
    await b.tap('返回');
    await b.screen('home');
    await nav.waitFor({ state: 'visible' });
    await b.capture('home');
    await nav.getByRole('button', { name: '返回目录' }).click();
    await eventually(async () => !(await b.page.locator('main iframe').count()), 'back in catalog');
    for (const path of [
      '/sessions/guest',
      '/games/' + id + '/club',
      '/games/' + id + '/rooms/join',
      '/games/' + id + '/rooms/' + room.room + '/ready',
    ]) {
      assert(evidence.includes(path), 'No response from HTTPS test API ' + path);
    }
    assert.deepEqual(a.errors, []);
    assert.deepEqual(b.errors, []);
    console.log('CLUB_SHELL_OK', id, origin, new URL(localApi).origin);
  } catch (error) {
    console.error(id, a.errors, b.errors, (await b.state().catch(() => null))?.text?.slice(-8));
    await b.capture('error').catch(() => {});
    throw error;
  } finally {
    await b.clean();
    await a.clean();
  }
}
const args = process.argv.slice(2);
try {
  await server.listen();
  for (const id of args.length ? args : clubGames) await run(id);
} finally {
  await browser.close();
  await server.close();
}
