const queueKey = 'carrom-ranked-lesson-receipts-v1';
function attemptId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (letter) => {
    const n = Math.floor(Math.random() * 16);
    return (letter === 'x' ? n : (n & 3) | 8).toString(16);
  });
}

// Only inputs enter the proof. Every score is reconstructed on the server.
// Keep completed proofs in the same durable profile as room recovery data.
export function createLessonRanking(community, save, onError, credited = () => {}) {
  let active = null,
    opening = Promise.resolve(),
    draining = null;
  function queue(profile) {
    const cache = (profile.roomCache ??= {});
    if (!Array.isArray(cache[queueKey])) cache[queueKey] = [];
    return cache[queueKey];
  }
  async function deliver() {
    const pending = [...(save.data.roomCache?.[queueKey] ?? [])];
    for (const receipt of pending) {
      try {
        await community.finishLesson(receipt);
        credited(receipt.attemptId);
      } catch (error) {
        if (
          ![
            'LESSON_EXPIRED',
            'INVALID_LESSON_REPLAY',
            'INVALID_INPUT',
            'GAME_CANCELLED',
            'SEQUENCE_CONFLICT',
          ].includes(error?.code)
        ) {
          onError('通关已保存，联网后重试上传排行');
          return;
        }
        onError('本次成绩未进入公开榜，通关进度已保留');
      }
      await save.edit((d) => {
        d.roomCache[queueKey] = queue(d).filter((r) => r.attemptId !== receipt.attemptId);
      });
    }
  }
  const flush = () => {
    if (!community.enabled) return Promise.resolve();
    if (draining) return draining;
    draining = deliver().finally(() => {
      draining = null;
    });
    return draining;
  };
  return {
    start(levelId) {
      active = null;
      opening = Promise.resolve();
      if (!levelId || !community.enabled) return;
      active = { levelId, attemptId: attemptId(), shots: [] };
      // Lost start receipts can still be settled with the original attempt ID.
      opening = community.startLesson({ levelId, attemptId: active.attemptId }).catch(() => {});
    },
    restore(proof, levelId) {
      opening = Promise.resolve();
      active =
        community.enabled &&
        proof?.levelId === levelId &&
        Array.isArray(proof?.shots) &&
        typeof proof.attemptId === 'string'
          ? structuredCopy(proof)
          : null;
    },
    checkpoint() {
      return active && structuredCopy(active);
    },
    shot(position, shot) {
      if (active && active.shots.length < 32)
        active.shots.push({ position, dx: shot.dx, dy: shot.dy, power: shot.power });
    },
    async finish(levelId) {
      const attempt = active,
        waitForStart = opening;
      active = null;
      if (!attempt || !levelId || levelId !== attempt.levelId || !attempt.shots.length) return;
      const receipt = { attemptId: attempt.attemptId, shots: attempt.shots };
      await save.edit((d) => {
        const pending = queue(d);
        if (!pending.some((r) => r.attemptId === receipt.attemptId)) pending.push(receipt);
      });
      await waitForStart;
      await draining;
      await flush();
    },
    flush,
  };
}
function structuredCopy(value) {
  return JSON.parse(JSON.stringify(value));
}
