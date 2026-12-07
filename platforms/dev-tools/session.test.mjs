import assert from 'node:assert/strict';
import test from 'node:test';
import { createDevSession } from './session.mjs';

test('developer controls and diagnostics are session-local and restore host transports', async () => {
  const task = {};
  const host = {
    console: { log() {} },
    fetch: async () => ({ status: 204 }),
    wx: {
      request(options) {
        options.complete({ statusCode: 201 });
        return task;
      },
    },
  };
  const { fetch } = host,
    { request } = host.wx,
    { log } = host.console;
  const choices = [{ id: 'membership', label: '会员' }];
  const regular = createDevSession(host, false, choices);
  regular.toggle('membership');
  assert.equal(regular.get('membership'), false);
  assert.equal(host.fetch, fetch);
  const dev = createDevSession(host, true, choices);
  dev.toggle('membership');
  assert.equal(dev.get('membership'), true);
  await host.fetch('https://example.com/game/profile?player=abc');
  let completed = false;
  assert.equal(
    host.wx.request({
      url: 'https://example.com/room?token=secret',
      method: 'POST',
      complete() {
        completed = true;
      },
    }),
    task,
  );
  assert.equal(completed, true);
  assert.match(dev.requests[0], /^POST \/room · 201/);
  assert.match(dev.requests[1], /^GET \/game\/profile · 204/);
  for (let i = 0; i < 65; i++) host.console.log(i);
  assert.equal(dev.consoleLines.length, 60);
  dev.dispose();
  assert.equal(host.fetch, fetch);
  assert.equal(host.wx.request, request);
  assert.equal(host.console.log, log);
});
