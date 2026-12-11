import test from 'node:test';
import assert from 'node:assert/strict';
import { createLessonRanking } from '../src/lesson-rank.mjs';

test('续局保留原出杆证明；上传丢包后沿用同一局号，普通桌和旧存档不入榜', async () => {
  const starts = [],
    submissions = [];
  const store = {
    data: { roomCache: {} },
    async edit(fn) {
      return fn(this.data);
    },
  };
  let fail = true;
  const api = {
    enabled: true,
    async startLesson(value) {
      starts.push(value);
    },
    async finishLesson(value) {
      submissions.push(value);
      if (fail) throw Error('offline');
    },
  };
  const model = createLessonRanking(api, store, () => {});
  model.start(null);
  assert.equal(model.checkpoint(), null);
  model.restore(undefined, 'first-touch');
  assert.equal(model.checkpoint(), null);
  model.start('first-touch');
  model.shot(500, { dx: -355, dy: -610, power: 0.44, pull: 90 });
  const restored = createLessonRanking(api, store, () => {});
  restored.restore(model.checkpoint(), 'first-touch');
  await restored.finish('first-touch');
  assert.equal(submissions[0].attemptId, starts[0].attemptId);
  assert.deepEqual(submissions[0].shots, [{ position: 500, dx: -355, dy: -610, power: 0.44 }]);
  fail = false;
  const restarted = createLessonRanking(api, store, () => {});
  await restarted.flush();
  await restarted.flush();
  assert.equal(submissions.length, 2);
  assert.deepEqual(submissions[0], submissions[1]);
});
