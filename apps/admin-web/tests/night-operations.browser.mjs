import assert from 'node:assert/strict';
import { installControlFixture, collectBrowserErrors } from './control.fixture.mjs';

export async function nightOperationsBrowserChecks(browser, url, evidence) {
  let checks = 0;
  for (const width of [1360, 390, 320]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      hasTouch: width < 500,
      isMobile: width < 500,
    });
    try {
      const page = await context.newPage(),
        clean = await collectBrowserErrors(page);
      const f = await installControlFixture(page);
      const now = Date.now() - 10000;
      const ops = {
        announcements: [
          {
            id: 'ops-news',
            title: '维护公告',
            body: '本次维护已经完成。',
            enabled: true,
            startsAt: now,
          },
        ],
        compensations: [
          {
            id: 'ops-grant',
            title: '维护补偿',
            body: '每位符合条件的玩家仅领取一次。',
            loginFrom: now - 86400000,
            loginTo: now,
            reward: { coins: 200, xp: 100, packs: 1 },
          },
        ],
        release: {
          schemaVersion: 1,
          builds: [
            {
              buildId: 'night-build-a',
              channel: 'taptap-h5',
              version: '1.0.0',
              backendVersion: '1.0.0',
              ranked: 'solo-a',
              multiplayer: 'duel-a',
            },
            {
              buildId: 'night-build-b',
              channel: 'taptap-h5',
              version: '1.0.1',
              backendVersion: '2.0.0',
              ranked: 'solo-b',
              multiplayer: 'duel-b',
            },
            ...[9, 10, 2, 3, 4, 5, 6, 7, 8].map((patch) => ({
              buildId: `night-build-${patch}`,
              channel: 'taptap-h5',
              version: `1.0.${patch}`,
              backendVersion: `1.0.${patch}`,
              ranked: 'solo-a',
              multiplayer: 'duel-a',
            })),
          ],
          channels: [{ channel: 'taptap-h5', latestBuildId: 'night-build-b' }],
          allowNew: { ranked: ['solo-a', 'solo-b'], multiplayer: ['duel-a', 'duel-b'] },
          legacy: {
            channel: 'taptap-h5',
            ranked: 'solo-a',
            multiplayer: 'duel-a',
            backendVersion: '1.0.0',
          },
        },
      };
      f.state.snapshot.nightOperations = structuredClone(ops);
      f.state.snapshot.games['night-overwatch'] = 'enabled';
      f.revisions.find((r) => r.id === f.state.revisionId).snapshot = structuredClone(
        f.state.snapshot,
      );
      const history = Array.from({ length: 5 }, (_, i) => ({
        version: i === 0 ? '3.0.0' : `1.0.${4 - i}`,
        sourceSHA: 'a'.repeat(40),
        release: `release-${i}`,
        mode: 'execute',
        services: ['runtime'],
        activeImages: { runtime: 'sha256:' + 'a'.repeat(64) },
        verifiedAt: now - i * 1000,
      }));
      f.deployments = { current: history[0], history };
      const runtime = {
        checkedAt: Date.now(),
        error: null,
        otherInstances: [],
        report: {
          instanceId: 'qa-runtime',
          ranked: {
            current: 'solo-b',
            supported: ['solo-a', 'solo-b', 'night-input-replay-v18'],
          },
          multiplayer: { current: 'duel-b', supported: ['duel-a', 'duel-b'] },
        },
      };
      f.nightRuntime = structuredClone(runtime);
      const activate = (locator) => (width < 500 ? locator.tap() : locator.click());
      const button = (name) => page.getByRole('button', { name, exact: true });
      const publish = async () => {
        const version = f.state.version;
        await activate(button('查看改动并发布'));
        await page.getByRole('textbox', { name: '变更理由', exact: true }).fill('运营专项验证');
        await activate(button('保存草稿'));
        await page.getByText('草稿已保存，尚未发布', { exact: true }).waitFor();
        await activate(button('发布此草稿'));
        await activate(button('确认发布'));
        await page
          .getByRole('region', { name: '保存与发布' })
          .getByText('与线上一致', { exact: true })
          .waitFor();
        assert.equal(f.state.version, version + 1);
      };
      await page.goto(url + '/games');
      const tab = (name) => activate(page.getByRole('tab', { name, exact: true }));
      await checkCarromAnnouncements(page, width, evidence);
      await tab('夜航运营');
      const backend = page.getByRole('table', { name: '新局开关分组', exact: true });
      const builds = page.getByRole('table', { name: '前端版本登记', exact: true });
      const dialog = page.getByRole('dialog');
      const settle = () =>
        page.waitForFunction(
          () =>
            !document.querySelector(
              '[class*="-zoom-appear"],[class*="-zoom-enter"],[class*="-zoom-leave"]',
            ),
        );
      const confirm = async (name) => {
        await activate(dialog.getByRole('button', { name, exact: true }));
        await dialog.waitFor({ state: 'hidden' });
      };
      await tab('补偿管理');
      const compensations = page.getByRole('table', { name: '补偿列表' });
      // A published compensation opens read-only and offers no void action anywhere.
      assert.equal(await compensations.getByRole('button', { name: /^作废/ }).count(), 0);
      await activate(compensations.getByRole('button', { name: '查看 维护补偿' }));
      await dialog.waitFor();
      await settle();
      // Mobile browsers can expand innerWidth to the overflowing grid.
      assert(
        (await page.evaluate(() => document.documentElement.scrollWidth)) <= width + 1,
        'compensation dialog must fit the device viewport',
      );
      assert(await page.getByRole('textbox', { name: '消息标题' }).isDisabled());
      assert(await page.getByRole('spinbutton', { name: '补偿金币' }).isDisabled());
      await page.waitForFunction(() => !document.querySelector('.ant-message-notice'));
      await page.screenshot({
        path: `${evidence}/night-locked-compensation-${width}.png`,
        fullPage: true,
      });
      await confirm('关闭');
      await activate(compensations.getByRole('button', { name: '复制 维护补偿' }));
      await dialog.getByText('复制补偿', { exact: true }).waitFor();
      assert.equal(await dialog.getByLabel('消息标题').inputValue(), '维护补偿');
      const copiedAmount = dialog.getByRole('spinbutton', { name: '补偿金币' });
      assert.equal(await copiedAmount.inputValue(), '200');
      assert(await copiedAmount.isEnabled());
      await copiedAmount.fill('32');
      await activate(dialog.getByRole('button', { name: '近 7 天', exact: true }));
      await confirm('取消');
      assert.equal(await compensations.locator('tbody tr').count(), 1);
      assert.equal(f.state.snapshot.nightOperations.compensations[0].reward.coins, 200);
      await tab('公告管理');
      const announcements = page.getByRole('table', { name: '公告列表' });
      await activate(announcements.getByRole('button', { name: '复制 维护公告' }));
      assert.equal(await dialog.getByLabel('消息正文').inputValue(), '本次维护已经完成。');
      const starts = dialog.getByLabel('生效时间', { exact: true });
      const ends = dialog.getByLabel('失效时间（可留空）', { exact: true });
      await starts.fill('2028/02/29 8:30');
      await ends.fill('2028-02-30 08:30');
      assert(await dialog.getByRole('button', { name: '确定新增' }).isDisabled());
      await activate(dialog.getByRole('button', { name: '生效后 1 天', exact: true }));
      assert.equal(await ends.inputValue(), '2028-03-01 08:30:00');
      assert(await dialog.getByRole('button', { name: '确定新增' }).isEnabled());
      const height = width === 320 ? 568 : width === 390 ? 844 : 768;
      await page.setViewportSize({ width, height });
      await activate(dialog.getByRole('button', { name: '选择生效时间', exact: true }));
      const calendar = page.getByRole('region', { name: '选择日期', exact: true });
      await calendar.getByLabel('跳转年月').selectOption('2028-03');
      await activate(calendar.getByRole('button', { name: '上个月' }));
      await activate(calendar.getByRole('button', { name: '2028-02-28' }));
      await calendar.getByLabel('时', { exact: true }).selectOption('10');
      await calendar.getByLabel('分', { exact: true }).selectOption('45');
      await calendar.getByLabel('秒', { exact: true }).selectOption('17');
      const bounds = await calendar.boundingBox();
      assert(
        bounds &&
          bounds.x >= 0 &&
          bounds.y >= 0 &&
          bounds.x + bounds.width <= width + 1 &&
          bounds.y + bounds.height <= height + 1,
        JSON.stringify({ bounds, width, height }),
      );
      await page.screenshot({ path: evidence + '/calendar-' + width + '.png' });
      await activate(calendar.getByRole('button', { name: '确定时间' }));
      assert.equal(await starts.inputValue(), '2028-02-28 10:45:17');
      await starts.fill('20280229184515');
      await starts.blur();
      assert.equal(await starts.inputValue(), '2028-02-29 18:45:15');
      await activate(dialog.getByRole('button', { name: '长期', exact: true }));
      assert.equal(await ends.inputValue(), '');
      await page.setViewportSize({ width, height: 900 });
      await confirm('取消');
      // New announcements start offline; cancelling the dialog adds nothing.
      await activate(button('新增公告'));
      await page.getByRole('textbox', { name: '消息标题' }).fill('作废的输入');
      await confirm('取消');
      assert.equal(await announcements.locator('tbody tr').count(), 1);
      await activate(button('新增公告'));
      await page
        .getByRole('textbox', { name: '消息标题' })
        .fill('新的公告 <script>保持纯文本</script>');
      assert(await dialog.getByRole('button', { name: '确定新增' }).isDisabled());
      await page
        .getByRole('textbox', { name: '消息正文' })
        .fill('版本维护完成。\n公告支持换行，按原文展示。');
      await confirm('确定新增');
      await activate(page.getByRole('tab', { name: '已下线 1', exact: true }));
      assert.equal(await announcements.locator('tbody tr').count(), 1);
      // Going live ends the earlier overlapping announcement when the new one starts.
      await activate(announcements.getByRole('button', { name: /^上线/ }));
      await activate(page.getByRole('tab', { name: '全部 2', exact: true }));
      assert.equal(await page.getByRole('tab', { name: /^已下线 0/ }).count(), 1);
      await publish();
      const [kept, added] = f.state.snapshot.nightOperations.announcements;
      assert.equal(kept.enabled && added.enabled, true);
      assert.equal(kept.endsAt, added.startsAt);
      await tab('补偿管理');
      // An unpublished draft can be voided and restored, never deleted.
      await activate(button('新增补偿'));
      await page.getByRole('textbox', { name: '消息标题' }).fill('补偿测试');
      await page.getByRole('textbox', { name: '消息正文' }).fill('金币、经验与补给箱各发放一次。');
      assert(await dialog.getByRole('button', { name: '确定新增' }).isDisabled());
      await page.getByRole('spinbutton', { name: '补偿金币' }).fill('10');
      await page
        .getByRole('textbox', { name: '指定玩家 ID' })
        .fill('11111111-1111-4111-8111-111111111111\n22222222-2222-4222-8222-222222222222');
      await confirm('确定新增');
      await activate(compensations.getByRole('button', { name: '作废 补偿测试' }));
      await activate(page.getByRole('tab', { name: '已作废 1', exact: true }));
      assert.equal(await compensations.locator('tbody tr').count(), 1);
      await activate(compensations.getByRole('button', { name: '恢复 补偿测试' }));
      await activate(page.getByRole('tab', { name: '草稿 1', exact: true }));
      assert.equal(await compensations.locator('tbody tr').count(), 1);
      await publish();
      assert.equal(f.state.snapshot.nightOperations.compensations.length, 2);
      assert.equal(
        f.state.snapshot.nightOperations.compensations.find((c) => c.title === '补偿测试').playerIds
          .length,
        2,
      );
      await tab('版本与部署');
      const runtimeRules = page.getByRole('table', { name: '服务端实际规则' });
      await runtimeRules.getByText('night-input-replay-v18', { exact: true }).waitFor();
      assert(
        await runtimeRules.evaluate(
          (table) => table.offsetWidth <= table.parentElement.clientWidth,
        ),
        'runtime rules fit without horizontal scrolling',
      );
      const buildA = builds.getByRole('row').filter({ hasText: 'night-build-a' });
      const buildB = builds.getByRole('row').filter({ hasText: 'night-build-b' });
      await buildA.getByText('可开新局 · 保留规则', { exact: true }).first().waitFor();
      assert.deepEqual(
        await buildA
          .getByRole('button')
          .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label'))),
        ['关闭新局', '设为推荐', '更多'],
      );
      const recommend = (row) => row.getByRole('button', { name: '设为推荐', exact: true });
      assert(await recommend(buildB).isDisabled());
      await activate(recommend(buildA));
      await buildA.getByText('草稿设为推荐', { exact: true }).waitFor();
      await buildB.getByText('推荐版本', { exact: true }).waitFor();
      await activate(recommend(buildB));
      await buildB.getByText('推荐版本', { exact: true }).waitFor();
      assert.deepEqual(
        await builds.locator('tbody strong').allTextContents(),
        Array.from({ length: 11 }, (_, index) => `1.0.${10 - index}`),
      );
      assert.deepEqual(
        (await backend.locator('tbody tr > :first-child').allTextContents()).slice(0, 3),
        ['2.0.0', '1.0.10', '1.0.9'],
      );
      const buildList = page.getByRole('region', { name: '前端版本登记列表' });
      await buildList.evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      assert(
        await buildList.evaluate(
          (el) =>
            el.scrollTop > 0 &&
            el.clientHeight <= 480 &&
            Math.abs(
              el.querySelector('th').getBoundingClientRect().top - el.getBoundingClientRect().top,
            ) <= 2,
        ),
      );
      const openActions = async (row) => {
        await page.getByRole('menu').waitFor({ state: 'hidden' });
        await activate(row.getByRole('button', { name: '更多', exact: true }));
        return page.getByRole('menu');
      };
      const versionInput = page.getByRole('textbox', { name: '前端版本号', exact: true });
      await versionInput.fill('9.9.9');
      const writes = f.requests.filter((r) => r.method !== 'GET').length;
      f.nightRuntime.report.ranked = { current: 'solo-a', supported: ['solo-a'] };
      await activate(button('刷新服务端规则'));
      const singleB = buildB.getByRole('cell').nth(1);
      const duelB = buildB.getByRole('cell').nth(2);
      await singleB.getByText('缺少规则执行器', { exact: true }).waitFor();
      await duelB.getByText('可开新局', { exact: true }).waitFor();
      assert.equal(
        await versionInput.inputValue(),
        '9.9.9',
        'runtime refresh preserves registration draft',
      );
      assert.equal(
        f.requests.filter((r) => r.method !== 'GET').length,
        writes,
        'runtime refresh does not publish',
      );
      await page.getByText('1 个启用的客户端版本与运行服务端不兼容', { exact: true }).waitFor();
      await page.screenshot({
        path: `${evidence}/night-rule-mismatch-${width}.png`,
        fullPage: true,
      });
      f.nightRuntime = { ...runtime, report: null, error: 'UNAVAILABLE' };
      await activate(button('刷新服务端规则'));
      await singleB.getByText('待核实', { exact: true }).waitFor();
      f.nightRuntime = { ...runtime, checkedAt: Date.now() - 61_000 };
      await activate(button('刷新服务端规则'));
      await page.getByText('服务端规则待核实', { exact: true }).waitFor();
      f.nightRuntime = { ...runtime, checkedAt: Date.now(), otherInstances: ['mixed-runtime'] };
      await activate(button('刷新服务端规则'));
      await buildA.getByText('部分实例待核实', { exact: true }).first().waitFor();
      f.nightRuntime = { ...runtime, checkedAt: Date.now() };
      await activate(button('刷新服务端规则'));
      await singleB.getByText('可开新局', { exact: true }).waitFor();
      await versionInput.fill('');
      assert.equal(
        await page.getByRole('table', { name: '后端上线历史' }).locator('tbody tr').count(),
        5,
      );
      const service = backend.getByRole('row').filter({ hasText: '1.0.0' });
      await activate(service.getByRole('button', { name: '关闭新局', exact: true }));
      const singleA = buildA.getByRole('cell').nth(1);
      await singleA.getByText('可开新局 · 保留规则', { exact: true }).waitFor();
      await singleA.getByText('分组已停开', { exact: true }).waitFor();
      await singleA.getByText('草稿预览', { exact: true }).waitFor();
      assert(
        await (await openActions(buildA)).getByRole('menuitem', { name: '快速回退' }).isDisabled(),
      );
      await page.keyboard.press('Escape');
      await publish();
      assert.deepEqual(f.state.snapshot.nightOperations.release.disabledBackendVersions, ['1.0.0']);
      await singleA.getByText('分组已停开', { exact: true }).waitFor();
      assert.equal(await singleA.getByText('草稿预览', { exact: true }).count(), 0);
      await activate(service.getByRole('button', { name: '恢复新局', exact: true }));
      await publish();
      const beforeRollback = structuredClone(f.state.snapshot.nightOperations);
      await activate((await openActions(buildA)).getByRole('menuitem', { name: '快速回退' }));
      await page.getByRole('textbox', { name: '版本回退理由' }).fill('回退到保留版本');
      await activate(button('确认回退游戏版本'));
      await page.getByText('渠道推荐版本已回退，公告与补偿已保留。', { exact: true }).waitFor();
      assert.equal(
        f.state.snapshot.nightOperations.release.channels[0].latestBuildId,
        'night-build-a',
      );
      assert.deepEqual(
        f.state.snapshot.nightOperations.compensations,
        beforeRollback.compensations,
      );
      assert.deepEqual(
        f.state.snapshot.nightOperations.announcements,
        beforeRollback.announcements,
      );
      assert(
        await (await openActions(buildA)).getByRole('menuitem', { name: '移除登记' }).isDisabled(),
      );
      await page.keyboard.press('Escape');
      await activate((await openActions(buildB)).getByRole('menuitem', { name: '移除登记' }));
      await publish();
      assert(f.state.snapshot.nightOperations.release.builds[1].removed);
      await activate((await openActions(buildB)).getByRole('menuitem', { name: '恢复登记' }));
      await publish();
      const release = { ...ops.release.builds[1], buildId: 'night-build-c', version: '1.0.2' };
      await page.getByLabel('导入 H5 构建清单', { exact: true }).setInputFiles({
        name: 'night-manifest.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ release })),
      });
      await page.getByText('支持当前规则', { exact: true }).first().waitFor();
      await activate(button('登记到草稿'));
      await builds
        .getByRole('row')
        .filter({ hasText: 'night-build-c' })
        .getByText('草稿预览')
        .first()
        .waitFor();
      await publish();
      assert.equal(f.state.snapshot.nightOperations.release.builds.at(-1).version, '1.0.2');
      await activate(page.getByText('旧包兼容设置', { exact: true }));
      await activate(page.getByRole('combobox', { name: '从已登记包复制旧客户端映射' }));
      await activate(
        page.getByRole('option', { name: '1.0.1 · taptap-h5 · solo-b / duel-b · 2.0.0' }),
      );
      await page.getByText(/草稿映射 taptap-h5 · 开关分组 2.0.0/).waitFor();
      assert.equal(f.state.snapshot.nightOperations.release.legacy.ranked, 'solo-a');
      await page.waitForFunction(() => !document.querySelector('.ant-message-notice'));
      await page.screenshot({ path: `${evidence}/night-operations-${width}.png`, fullPage: true });
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'page must fit narrow viewport',
      );
      await clean();
      checks++;
      console.log(`NIGHT_OPERATIONS: full workflow at ${width}px`);
    } finally {
      await context.close();
    }
  }
  const context = await browser.newContext();
  try {
    const page = await context.newPage(),
      f = await installControlFixture(page, ['control.read']);
    await page.goto(url + '/games');
    await page.getByRole('tab', { name: '夜航运营', exact: true }).click();
    assert(await page.getByRole('button', { name: '新增公告', exact: true }).isDisabled());
    await page.getByRole('tab', { name: '版本与部署', exact: true }).click();
    assert(await page.getByRole('button', { name: '登记到草稿', exact: true }).isDisabled());
    // Release history has its own page, linked from the games page, with grouped changes.
    await page
      .getByRole('region', { name: '保存与发布' })
      .getByRole('link', { name: '发布记录' })
      .click();
    await page.getByRole('heading', { name: '发布记录', exact: true }).waitFor();
    await page
      .getByRole('table', { name: '草稿与发布历史' })
      .getByRole('button', { name: /^查看改动/ })
      .first()
      .click();
    await page.getByRole('dialog').getByLabel('配置差异').waitFor();
    assert.equal(f.writes.length, 0);
    checks++;
  } finally {
    await context.close();
  }
  return checks;
}

export async function checkCarromAnnouncements(page, width, evidence) {
  const data = { revision: 0, draft: [], published: [] };
  const scoped = new Map();
  const visits = new Set();
  const linked = { draft: [], published: [], versions: {}, counts: {}, live: {}, protectedIds: {} };
  let stale = false;
  const linkedWrites = [];
  const games = [
    'carrom-club',
    'cops-robbers',
    'cops-robbers-realtime',
    'xiangqi-five',
    'tetracube',
    'skybound-odyssey',
    'cage-rescue',
    'my-orchard',
    'chase-thief',
    'travel-bund',
    'courtyard-chess',
    'letters-words2',
    'ashfall-front',
    'vibeJam-myself-nullrange',
  ];
  await page.route(
    /\/api\/control\/carrom-announcements(?:\/(?:draft|publish))?\?view=linked$/,
    async (route) => {
      const req = route.request();
      if (req.method() === 'GET') {
        for (const g of games) {
          const row = g === 'carrom-club' ? data : scoped.get(g);
          linked.versions[g] = (row?.revision ?? 9) + (stale ? 1 : 0);
          linked.protectedIds[g] = [];
          linked.counts[g] = row?.draft.length ?? 0;
          linked.live[g] = row?.published.filter((a) => a.enabled) ?? [];
        }
      } else {
        const body = req.postDataJSON();
        linkedWrites.push(body);
        for (const [g, version] of Object.entries(body.versions)) {
          assert.equal(version, linked.versions[g]);
          linked.versions[g]++;
        }
        if (req.url().includes('/draft?'))
          linked.draft = [{ announcement: body.announcement, targets: body.targets }];
        else {
          assert.equal(body.sharedId, linked.draft[0].announcement.id);
          assert.equal(body.announcement, undefined);
          linked.published = structuredClone(linked.draft);
        }
      }
      await route.fulfill({ json: linked });
    },
  );
  await page.route(
    /\/api\/control\/(?:carrom-announcements|game-announcements\/(?:[a-z][a-z0-9-]*|vibeJam-myself-nullrange))(?:\/(?:draft|publish))?$/,
    async (route) => {
      const req = route.request();
      const game = new URL(req.url()).pathname.split('/game-announcements/')[1]?.split('/')[0];
      if (game && !scoped.has(game)) scoped.set(game, { revision: 9, draft: [], published: [] });
      if (game) visits.add(game);
      const target = game ? scoped.get(game) : data;
      if (req.method() === 'POST') {
        const body = req.postDataJSON();
        assert.equal(body.expectedVersion, target.revision);
        if (req.url().endsWith('/draft')) target.draft = body.announcements;
        else if (req.url().endsWith('/publish')) target.published = target.draft;
        else throw Error('Unexpected bulletin mutation');
        ++target.revision;
      }
      await route.fulfill({ json: target });
    },
  );
  const tap = (el) => (width < 500 ? el.tap() : el.click());
  const click = (name) => tap(page.getByRole('button', { name, exact: true }));
  await tap(page.getByRole('tab', { name: '游戏公告与补偿', exact: true }));
  await click('新增公告');
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('消息标题').fill('棋社维护完成');
  await dialog.getByLabel('消息正文').fill('感谢耐心等待，棋桌已开放。');
  const checkbox = dialog.getByRole('checkbox', { name: '发放金币补偿' });
  assert.equal(await checkbox.isChecked(), false);
  await tap(checkbox);
  const amount = dialog.getByRole('spinbutton', { name: '补偿金币' });
  const deadline = dialog.getByLabel('领取截止时间', { exact: true });
  await amount.fill('47');
  await deadline.fill('');
  assert(await dialog.getByRole('button', { name: '确定新增' }).isDisabled());
  const until = new Date(Date.now() + 86400000);
  // Accept ISO paste with T, including the original minute-only precision.
  const localDeadline = new Date(until.getTime() - until.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19)
    .replace(/:00$/, '');
  await deadline.fill(localDeadline);
  await dialog.getByText(/领取 47 金币/).waitFor();
  await deadline.blur();
  await page.waitForFunction(
    () => !document.querySelector('[class*="-zoom-appear"],[class*="-zoom-enter"]'),
  );
  await page.screenshot({ path: evidence + '/carrom-grant-' + width + '.png' });
  await click('确定新增');
  await dialog.waitFor({ state: 'hidden' });
  assert(await page.locator('#bulletin-game').isDisabled());
  await click('上线 棋社维护完成');
  const save = async () => {
    await page.getByLabel('变更说明', { exact: true }).fill('保存补偿公告');
    await click('保存草稿');
    await page.getByText(/草稿已保存，等待发布/).waitFor();
  };
  await save();
  assert.equal(data.published.length, 0);
  assert.deepEqual(data.draft[0].compensation, {
    coins: 47,
    claimUntil: Math.floor(until.getTime() / 1000) * 1000,
  });
  assert.equal(await page.getByLabel('变更说明', { exact: true }).inputValue(), '保存补偿公告');
  await click('发布公告');
  await click('确认发布');
  await page.getByText(/公告版本 2/).waitFor();
  assert.equal(data.published[0].title, '棋社维护完成');
  await click('复制 棋社维护完成');
  assert.equal(await amount.inputValue(), '47');
  await amount.fill('92');
  await click('取消');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(data.published[0].compensation.coins, 47);
  await click('编辑 棋社维护完成');
  await tap(checkbox);
  assert.equal(await amount.count(), 0);
  await click('确定修改');
  await dialog.waitFor({ state: 'hidden' });
  await save();
  assert.equal(data.draft[0].compensation, undefined);
  assert.equal(data.published[0].compensation.coins, 47);
  for (const name of ['围捕小队', '别跑！街区围捕', '象五子棋', '克朗棋']) {
    await tap(page.locator('.ant-select').filter({ has: page.locator('#bulletin-game') }));
    await tap(
      page
        .locator('.ant-select-item-option-content')
        .getByText(name, { exact: true })
        .or(page.locator('.ant-select-item-option-content').filter({ hasText: name }))
        .first(),
    );
    await page.getByText(name === '克朗棋' ? /公告版本 3/ : /公告版本 9/).waitFor();
    await page.locator('#bulletin-game:not(:disabled)').waitFor({ state: 'attached' });
  }
  assert.deepEqual([...visits], ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five']);
  for (const [name, id] of [
    ['无界滑行', 'skybound-odyssey'],
    ['打破笼子接住人', 'cage-rescue'],
    ['小贼哪里跑', 'chase-thief'],
    ['外滩漫游', 'travel-bund'],
    ['童年石子棋', 'courtyard-chess'],
    ['词屿', 'letters-words2'],
    ['灰烬防线', 'ashfall-front'],
    ['零域', 'vibeJam-myself-nullrange'],
    ['我的果园', 'my-orchard'],
  ]) {
    await tap(page.locator('.ant-select').filter({ has: page.locator('#bulletin-game') }));
    await tap(page.locator('.ant-select-item-option-content').getByText(name, { exact: true }));
    await page.getByText(/公告版本 9/).waitFor();
    await click('新增公告');
    await dialog.getByLabel('消息标题').fill(name + '维护补偿');
    await dialog.getByLabel('消息正文').fill('感谢耐心等待。');
    await tap(checkbox);
    await amount.fill('59');
    await deadline.fill(localDeadline);
    await click('确定新增');
    await dialog.waitFor({ state: 'hidden' });
    await click('上线 ' + name + '维护补偿');
    await save();
    assert.equal(scoped.get(id).published.length, 0);
    await click('发布公告');
    await click('确认发布');
    await page.getByText(/公告版本 11/).waitFor();
    assert.equal(scoped.get(id).published[0].compensation.coins, 59);
    assert.equal(scoped.get(id).published[0].title, name + '维护补偿');
  }
  stale = true;
  const orchardEdit = page.getByRole('button', { name: '编辑 我的果园维护补偿' });
  const reloadRoute = '**/api/control/game-announcements/my-orchard';
  const started = page.waitForRequest(reloadRoute),
    resume = Promise.withResolvers();
  await page.route(
    reloadRoute,
    async (route) => {
      await resume.promise;
      await route.fallback();
    },
    { times: 1 },
  );
  await click('重新读取');
  try {
    await started;
    assert(await orchardEdit.isDisabled(), 'a slow refresh must not open the old row for editing');
  } finally {
    resume.resolve();
  }
  await page.getByText('公告已被其他管理员更新。请重新读取后再编辑。', { exact: true }).waitFor();
  assert(await orchardEdit.isDisabled(), 'different revisions must never be combined');
  assert(await page.getByRole('button', { name: '复制 我的果园维护补偿' }).isDisabled());
  stale = false;
  await click('重新读取');
  await click('复制 我的果园维护补偿');
  await dialog.getByLabel('消息标题').fill('双游戏维护');
  const target = (name) => dialog.getByRole('checkbox', { name, exact: true });
  await tap(target('全选游戏'));
  assert.equal(await dialog.locator('.notice-grid input:checked').count(), games.length);
  await click('清空选择');
  assert(await dialog.getByRole('button', { name: '保存多游戏草稿' }).isDisabled());
  await tap(target('我的果园'));
  await tap(target('童年石子棋'));
  assert.equal(await amount.inputValue(), '59');
  const enabled = target('发布后展示');
  assert.equal(await enabled.isChecked(), false);
  await tap(enabled);
  await tap(target('童年石子棋'));
  assert.equal(await enabled.count(), 0);
  await tap(target('童年石子棋'));
  assert.equal(await enabled.isChecked(), false);
  await tap(enabled);
  await dialog.getByLabel('多游戏变更说明').fill('测试跨游戏草稿');
  await page.waitForFunction(
    () => !document.querySelector('[class*="-zoom-appear"],[class*="-zoom-enter"]'),
  );
  assert((await page.evaluate(() => document.documentElement.scrollWidth)) <= width + 1);
  await dialog.locator('.ant-modal-body').evaluate((el) => {
    el.scrollTop = 0;
    window.getSelection()?.removeAllRanges();
  });
  await page.waitForFunction(() => !document.querySelector('.ant-message-notice'));
  await page.screenshot({ path: evidence + '/linked-editor-' + width + '.png' });
  await click('保存多游戏草稿');
  await dialog.waitFor({ state: 'hidden' });
  await page.getByText('多游戏公告 · 1 条', { exact: true }).waitFor();
  assert.equal(linkedWrites.length, 1);
  assert.equal(linked.published.length, 0);
  assert.deepEqual(linkedWrites[0].versions, { 'my-orchard': 11, 'courtyard-chess': 11 });
  assert.match(linkedWrites[0].announcement.id, /^shared-/);
  assert.equal(await page.getByRole('table', { name: '公告列表' }).locator('tbody tr').count(), 1);
  await click('发布 双游戏维护');
  await dialog.getByText('童年石子棋', { exact: true }).waitFor();
  await dialog.getByText('我的果园', { exact: true }).waitFor();
  await click('取消');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(linkedWrites.length, 1);
  await click('发布 双游戏维护');
  await click('确认发布');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(linkedWrites.length, 2);
  assert.equal(linked.published.length, 1);
  assert.deepEqual(linked.published[0].targets.sort(), ['courtyard-chess', 'my-orchard']);
  assert.equal(await page.getByRole('button', { name: '发布 双游戏维护' }).count(), 0);
  await click('复制 双游戏维护');
  assert.equal(await target('童年石子棋').isChecked(), true);
  assert.equal(await target('我的果园').isChecked(), true);
  assert.equal(await enabled.isChecked(), false);
  await click('取消');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(linkedWrites.length, 2);
}
