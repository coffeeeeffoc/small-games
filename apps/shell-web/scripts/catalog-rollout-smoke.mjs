// Real browser coverage of the catalog; the game iframe is a navigation fixture.
// Run after building shared workspace contracts: CHROMIUM_PATH=/usr/bin/chromium node scripts/catalog-rollout-smoke.mjs
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';

const data = JSON.parse(await readFile(new URL('../src/game-assessments.json', import.meta.url)));
const registry = JSON.parse(
  await readFile(new URL('../src/standalone-games.json', import.meta.url)),
);
const gameIds = (games) => games.map((game) => game.id).sort();
const groups = {
  previous: '上轮已改造',
  current: '本轮改造',
  later: '有潜力 · 后续改造',
  hold: '暂缓投入',
};
const all = gameIds(registry);
assert.equal(new Set(all).size, all.length, 'duplicate game in registry');
assert.deepEqual(gameIds(data.games), all, 'assessments must cover the registered games exactly');
const scheduled = Object.fromEntries(
  Object.keys(groups).map((key) => [key, data.games.filter((game) => game.schedule === key)]),
);
assert.deepEqual(gameIds(Object.values(scheduled).flat()), all, 'unknown schedule');
const potential = data.games.filter((game) => game.potential.includes('potential'));
const none = data.games.filter((game) => game.potential.includes('none'));
const mobileCurrent = scheduled.current.filter((game) => game.platforms.includes('mobile'));
const countLabel = (count, total) => (count === total ? String(total) : `${count} / ${total}`);
const output = new URL(
  process.env.CAPTURE_GAME_EVIDENCE === '1'
    ? '../../../docs/plans/2026-10-11-catalog-complete-verification/'
    : '../../../outputs/catalog-rollout/',
  import.meta.url,
);
await mkdir(output, { recursive: true });
const server = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  base: '/small-games/',
  mode: 'pages',
  server: { host: '127.0.0.1', port: 0 },
});
let browser;
const report = [];
try {
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}/small-games/`;
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      process.env.PLAYWRIGHT_EXECUTABLE_PATH ||
      (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  });
  for (const width of [320, 390, 1280]) {
    const touch = width < 500;
    const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: touch });
    // Cold workspace module transforms on Windows can exceed the default navigation timeout.
    page.setDefaultNavigationTimeout(120000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/games/tiny-signals/index.html?*', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset="utf-8"><p>目录往返导航验证</p>',
      }),
    );
    const activate = (locator) => (touch ? locator.tap() : locator.click());
    const tabs = page.getByRole('group', { name: '评估分组' });
    const tab = (label) => tabs.getByRole('button', { name: new RegExp(`^${label}`) });
    const articles = page.locator('article[data-game-id]');
    const ids = async () =>
      (await articles.evaluateAll((items) => items.map((item) => item.dataset.gameId))).sort();
    await page.goto(`${base}?dev=0`);
    await expect(articles).toHaveCount(all.length);
    assert.deepEqual(await ids(), all);
    for (const [schedule, label] of Object.entries(groups)) {
      await activate(tab(label));
      await expect(articles).toHaveCount(scheduled[schedule].length);
      assert.deepEqual(await ids(), gameIds(scheduled[schedule]));
      assert(
        await articles.evaluateAll((items) =>
          items.every((item) => {
            const status = item.querySelector('.game-rollout');
            return (
              status?.querySelector('strong')?.textContent &&
              status?.querySelector('span')?.textContent &&
              !status.closest('details')
            );
          }),
        ),
        'every card exposes both scheduling and implementation status',
      );
    }
    await activate(tab('全部游戏'));
    await activate(page.locator('.catalog-facet').getByRole('button', { name: /^有潜力/ }));
    await expect(articles).toHaveCount(potential.length);
    assert.deepEqual(await ids(), gameIds(potential));
    await expect(tab('暂缓投入').locator('.facet-count')).toHaveText(
      countLabel(
        potential.filter((game) => game.schedule === 'hold').length,
        scheduled.hold.length,
      ),
    );
    await activate(tab('清空筛选'));
    await activate(tab('全部游戏'));
    await activate(page.locator('.catalog-facet').getByRole('button', { name: /^毫无潜力/ }));
    await expect(articles).toHaveCount(none.length);
    assert.deepEqual(await ids(), gameIds(none));
    await activate(tab('清空筛选'));
    await activate(tab('本轮改造'));
    await activate(page.locator('.catalog-facet').getByRole('button', { name: /^移动端小游戏/ }));
    const selectedIds = gameIds(mobileCurrent);
    await expect(articles).toHaveCount(selectedIds.length);
    await expect(tab('本轮改造').locator('.facet-count')).toHaveText(
      countLabel(selectedIds.length, scheduled.current.length),
    );
    await activate(page.getByRole('button', { name: '详情卡片', exact: true }));
    assert.deepEqual(await ids(), selectedIds);
    const savedUrl = page.url();
    await page.reload();
    await expect(articles).toHaveCount(selectedIds.length);
    assert.deepEqual(await ids(), selectedIds);
    assert.equal(new URL(page.url()).searchParams.get('catalogTab'), 'current');
    assert.equal(new URL(page.url()).searchParams.get('catalog_platforms'), 'mobile');
    await expect(page.locator('.catalog-list')).toHaveCount(0);
    const chase = page.locator('[data-game-id="tiny-signals"]');
    await activate(chase.locator('summary'));
    await expect(chase.locator('details')).toHaveAttribute('open', '');
    await expect(chase.locator('details')).toContainText('排期理由');
    await activate(chase.locator('summary'));
    await chase.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(chase.locator('details')).toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(chase.locator('details')).not.toHaveAttribute('open');
    await activate(chase.getByRole('link', { name: '进入游戏', exact: true }));
    await expect(page.frameLocator('iframe').getByText('目录往返导航验证')).toBeVisible();
    await activate(page.getByRole('button', { name: '返回目录', exact: true }));
    await expect(articles).toHaveCount(selectedIds.length);
    assert.deepEqual(await ids(), selectedIds);
    await page.goBack(); // Return to the game entry in browser history.
    await expect(page.locator('iframe')).toHaveCount(1);
    await page.goBack(); // Return to the filtered catalog before launch.
    await expect(articles).toHaveCount(selectedIds.length);
    assert.deepEqual(await ids(), selectedIds);
    assert.equal(page.url(), savedUrl);
    assert(
      await page.evaluate(
        () => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth + 1,
      ),
      'no horizontal overflow',
    );
    const controlSizes = await page
      .locator('.catalog-filters button')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
    assert(
      controlSizes.every((height) => height >= 44),
      'all filter controls retain 44px touch height',
    );
    await page.evaluate(() => globalThis.scrollTo(0, 0));
    await page.screenshot({
      path: fileURLToPath(new URL(`rollout-${width}.png`, output)),
      fullPage: false,
    });
    if (width === 390)
      await chase.screenshot({ path: fileURLToPath(new URL('card-390.png', output)) });
    await page.goto(`${base}?catalogTab=focus`);
    await expect(articles).toHaveCount(scheduled.previous.length);
    await expect(tab('上轮已改造')).toHaveAttribute('aria-pressed', 'true');
    assert.deepEqual(await ids(), gameIds(scheduled.previous));
    assert.deepEqual(errors, []);
    report.push({
      width,
      input: touch ? 'Chromium touch emulation' : 'mouse',
      all: all.length,
      potential: potential.length,
      previous: scheduled.previous.length,
      current: scheduled.current.length,
      later: scheduled.later.length,
      hold: scheduled.hold.length,
      mobileCurrent: selectedIds.length,
      checks: [
        'all exact IDs',
        'exclusive schedule groups',
        'visible implementation status',
        'touch and keyboard assessment expansion',
        'facet intersections and total counts',
        'reload',
        'game return',
        'browser back',
        'legacy focus URL',
        'no horizontal overflow',
        '44px filters',
        'no page errors',
      ],
    });
    await page.close();
  }
  await writeFile(
    new URL('browser-report.json', output),
    JSON.stringify(
      {
        environment: `${process.platform} Chromium with emulated mobile input`,
        source:
          'Shell source served by Vite; iframe uses a navigation fixture, not gameplay validation',
        results: report,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(JSON.stringify(report));
} finally {
  await browser?.close();
  await server.close();
}
