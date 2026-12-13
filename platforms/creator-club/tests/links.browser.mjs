// Challenge links carry public map coordinates only, never credentials,
// developer flags or a way to bypass normal progression.
import assert from 'node:assert/strict';
import { clubGames } from '../stage.mjs';
import { phone, startBrowser } from './phone.mjs';
import { localPreview } from './serve.mjs';

const has = (key) => (s) => s.hits.some((h) => h.id === key);
async function run(id) {
  const i = clubGames.indexOf(id),
    url = server.base + id + '/';
  const offline = { label: 'links', url, offline: true };
  const a = await phone(browser, id, offline),
    b = await phone(browser, id, offline);
  try {
    await a.enter(url + '?dev=0&token=sample&password=sample#private');
    await a.tap('关卡挑战');
    if (i !== 2) await a.tap('试炼');
    await a.steps('关卡1', '暂停', '分享关卡');
    const msg = await a.page.evaluate(() => window.__capturedShare);
    assert(msg?.title.includes('第 1 关'));
    const link = new URL(msg.url),
      details = Object.fromEntries(link.searchParams);
    assert.equal(link.origin + link.pathname, url);
    assert(!link.hash && !link.username && !link.password);
    assert.equal(details.game, id);
    assert(!/(?:dev|token|password|room|user|sample)/i.test(link.search));
    if (i === 2) assert.equal(details.challenge, (await a.state()).game.task);
    else {
      assert.equal(details.mode, 'quick');
      assert.equal(details.level, '1');
    }
    await b.enter(msg.url);
    await b.until(has('确认'), 'challenge');
    await b.capture('challenge');
    await b.tap('确认');
    const play = await b.screen('play');
    assert.equal(play.level, 1);
    assert.equal(play.mode, i === 2 ? 'tactics' : 'quick');
    if (i === 2) assert.equal(play.game.task, details.challenge);
    await b.enter(msg.url + '&game=unrelated');
    assert(!has('确认')(await b.state()));
    await b.enter(msg.url + (i === 2 ? '&challenge=bogus' : '&level=9'));
    assert(!has('确认')(await b.state()));
    if (i === 2) {
      await b.enter(url + '?challenge=horse-leg');
      await b.tap('确认');
      assert.equal((await b.screen('play')).game.task, 'horse-leg');
    } else {
      await b.enter(url + '?mode=challenge&level=90');
      await b.tap('确认');
      const locked = await b.screen('levels');
      assert(locked.text.some((t) => t.includes('前一关')));
      assert(!has('关卡90')(locked));
      await b.enter(
        url +
          (i === 1
            ? '?mode=classic&level=1&role=robber&first=robber&rule=relay'
            : '?mode=escape&level=1&role=runner&first=runner'),
      );
      await b.tap('确认');
      const duel = await b.screen('play');
      if (i === 1) {
        assert.equal(duel.game.control, 'robber');
        assert.equal(duel.game.rule, 'relay');
      } else {
        assert.equal(duel.game.role, 'runner');
        assert.equal(duel.game.side, 'runner');
      }
    }
    assert.equal(a.actions.length + b.actions.length, 0);
    assert.deepEqual([...a.errors, ...b.errors], []);
    console.log('CLUB_CHALLENGE_LINK_OK', id);
  } catch (error) {
    await b.capture('error');
    console.error(id, (await b.state())?.text.slice(-9), a.errors, b.errors);
    throw error;
  } finally {
    await a.clean();
    await b.clean();
  }
}
const args = process.argv.slice(2),
  ids = args.length ? args : clubGames;
const server = await localPreview({ ids }),
  browser = await startBrowser();
try {
  for (const id of ids) await run(id);
} finally {
  await browser.close();
  await server.close();
}
